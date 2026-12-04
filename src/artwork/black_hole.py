"""Render the hero's accretion disk and a looping sheet of emissive gas (NumPy/Pillow)."""

from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter


ASSETS = Path(__file__).resolve().parents[2] / "assets" / "opening"
SPAN = 12.0                     # Image width in apparent shadow radii.
INCLINATION = 0.16              # Cosine of the viewing angle to the disk normal.
PHOTON_IMPACT = np.sqrt(27.0)   # Critical impact parameter in units of GM/c².
STEPS = 1200
IMPACTS = 4096


def ray_table():
    """Integrate Schwarzschild light rays once, indexed by impact and polar angle."""
    impact = np.linspace(0.001, 8.0, IMPACTS) * PHOTON_IMPACT
    step = 2 * np.pi / STEPS
    u = np.zeros_like(impact)
    speed = 1 / impact
    table = np.zeros((STEPS + 1, IMPACTS), np.float32)
    live = np.ones(IMPACTS, dtype=bool)
    for i in range(1, STEPS + 1):
        # u = GM/(rc²), with d²u/dφ² = 3u² − u.
        acceleration = 3 * u * u - u
        mid = u + 0.5 * step * speed + 0.125 * step**2 * acceleration
        next_speed = speed + step * (3 * mid * mid - mid)
        u += 0.5 * step * (speed + next_speed)
        live &= (u > 0) & (u < 0.5)
        u = np.where(live, u, 0.0)
        speed = np.where(live, next_speed, 0.0)
        table[i] = u
    return table


def smooth(low, high, value):
    p = np.clip((value - low) / (high - low), 0, 1)
    return p * p * (3 - 2 * p)


def trace(table, b, angle):
    a = np.clip(angle * STEPS / (2 * np.pi), 0, STEPS - 0.001)
    i = np.clip((b - 0.001) * (IMPACTS - 1) / 7.999, 0, IMPACTS - 1.001)
    a0, i0 = a.astype(int), i.astype(int)
    fa, fi = a - a0, i - i0
    near_left, near_right = table[a0, i0], table[a0, i0 + 1]
    far_left, far_right = table[a0 + 1, i0], table[a0 + 1, i0 + 1]
    valid = (near_left > 0) & (near_right > 0) & (far_left > 0) & (far_right > 0)
    first = (1 - fi) * near_left + fi * near_right
    last = (1 - fi) * far_left + fi * far_right
    # Interpolating across a captured ray would put isolated bright pixels inside the shadow.
    return np.where(valid, 1 / np.maximum(0.001, (1 - fa) * first + fa * last), 1000.0)


def material(radius, azimuth):
    """Light and filament phase in disk coordinates, shared by both lensed images."""
    r = np.maximum(radius, 3.6)
    log_r = np.log(r)
    inner = smooth(4.45, 6.8, radius)
    outer = np.exp(-np.maximum(r - 6.5, 0) / 14.5) / (1 + (r / 13.5)**2)
    doppler = (1 / (1 + .46 * np.cos(azimuth) * np.sqrt(6 / r)))**2.35
    energy = 1.0 * inner * outer * doppler
    warp = .56 * np.sin(azimuth * 3 + log_r * 1.9) + .25 * np.cos(azimuth * 7 - log_r * 3.4)
    bands = (.68 + .10 * np.sin(20 * log_r + warp) + .085 * np.sin(49 * log_r - warp * 1.3)
             + .055 * np.sin(102 * log_r + warp * 2) + .032 * np.cos(207 * log_r - warp * 3.5))
    return energy, np.maximum(.2, bands), log_r, warp


def projection(table, width, height):
    unit = width / SPAN
    x = (np.arange(width, dtype=np.float32)[None, :] + .5 - width / 2) / unit
    y = (np.arange(height, dtype=np.float32)[:, None] + .5 - height / 2) / unit
    impact = np.hypot(x, y)
    theta = np.arctan2(y, x)
    phi = np.arctan2(INCLINATION, np.sqrt(1 - INCLINATION**2) * np.sin(theta))
    sources = []
    transmission = 1.0
    taper = (1 - smooth(4.3, SPAN / 2, abs(x))) * (1 - smooth(2.0, height / (2 * unit), abs(y)))
    for angle in (phi, phi + np.pi):
        radius = trace(table, impact, angle)
        azimuth = np.arctan2(np.cos(angle) / np.sqrt(1 - INCLINATION**2), np.sin(angle) * np.cos(theta))
        energy, bands, log_r, warp = material(radius, azimuth)
        sources.append((energy * transmission * taper, bands, log_r, warp, azimuth))
        # Near-side plasma obscures the secondary image only where there is emitting material.
        transmission = 1 - .92 * smooth(4.7, 7.8, radius) * (1 - smooth(24, 60, radius))
    return impact, theta, sources


def to_image(rgb):
    return Image.fromarray(np.uint8(np.clip(rgb, 0, 1) * 255 + .5))


def disk_image(table):
    impact, theta, sources = projection(table, 1920, 896)
    primary, secondary = sources
    energy = primary[0] * primary[1] + .49 * secondary[0] * secondary[1]
    # The narrow ring picks up a little warmth and a cool outer fringe.
    illumination = .34 + .66 * ((1 - np.cos(theta - .23)) * .5)**1.6
    colors = []
    for offset, strength, tint in ((-.007, .62, 1.014), (.000, .49, .991), (.009, .48, .972)):
        distance = abs(impact - 1.012 - offset)
        rim = illumination * strength * (np.exp(-distance * 121) + .20 * np.exp(-distance * 31))
        colors.append(1 - np.exp(-2.24 * (energy * tint + rim)))
    image = to_image(np.stack(colors, axis=-1))
    # Local scattering softens the broad gas without removing the detail in the brightest filaments.
    bloom = np.asarray(image.filter(ImageFilter.GaussianBlur(6)), dtype=np.float32) / 255
    base = np.asarray(image, dtype=np.float32) / 255
    return to_image(base * .96 + bloom * .065)


def flow_sheet(table):
    width, height, columns = 600, 280, 4
    _, _, sources = projection(table, width, height)
    sheet = Image.new("RGB", (columns * width, 4 * height))
    for frame in range(16):
        phase = frame * (2 * np.pi / 16)
        light = np.zeros((height, width), dtype=np.float32)
        for multiplier, (energy, _, log_r, warp, azimuth) in zip((1, .42), sources):
            # Integer phase speeds keep both advected streams continuous at the loop seam.
            eddy = np.sin(4 * azimuth + 4.2 * log_r - phase)
            wisps = .5 + .5 * np.cos(36 * log_r + 1.7 * eddy + warp - phase)
            fine = .5 + .5 * np.sin(88 * log_r - 2 * eddy + 2 * azimuth - 2 * phase)
            light += multiplier * energy * (.15 * wisps**2 + .075 * fine**4)
        glow = 1 - np.exp(-2.6 * light)
        cell = to_image(np.stack((glow, glow * .982, glow * .966), axis=-1))
        sheet.paste(cell, (frame % columns * width, frame // columns * height))
    return sheet


if __name__ == "__main__":
    rays = ray_table()
    disk_image(rays).save(ASSETS / "lensed-disk.webp", quality=94, method=6)
    flow_sheet(rays).save(ASSETS / "disk-flow.webp", quality=84, method=6)
