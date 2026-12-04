"""Bake the hero's transparent accretion disk. Run manually with Python and Pillow."""

from math import atan2, cos, exp, hypot, sin
from pathlib import Path

from PIL import Image


def smooth(low, high, value):
    t = min(1.0, max(0.0, (value - low) / (high - low)))
    return t * t * (3 - 2 * t)


def gas_band(x, y, ridge, width, phase):
    # Uneven, closely spaced strands follow the same bend as the emitting gas.
    v = (y - ridge) / width
    if abs(v) > 3.8:
        return 0.0
    curl = sin(x * 2.5 + v * 1.9 + phase) + 0.45 * sin(x * 6 - v * 3.1)
    strands = (0.72 + 0.19 * sin(17 * v + curl * 1.4)
               + 0.09 * sin(39 * v + curl * 2 + phase))
    return exp(-1.45 * v * v) * strands + 0.16 * exp(-0.32 * v * v)


def pixel(x, y):
    radius = hypot(x, y)
    angle = atan2(y, x)
    distance = abs(x)
    bend = exp(-((distance / 1.10) ** 2.5))
    taper = exp(-((distance / 2.65) ** 2)) * (1 - smooth(3.1, 4.7, distance))
    hot_side = 0.96 - 0.32 * sin(x * 0.78)
    # The rear face bends over the shadow. Its fainter underside closes the ring.
    upper = gas_band(x, y, -1.14 * bend - 0.038 * x, 0.12 + 0.13 * bend, 0)
    lower = gas_band(x, y, 1.045 * bend + 0.08, 0.088 + 0.08 * bend, 2.1)
    plane = gas_band(x, y, 0.10 + 0.042 * sin(x * 1.5), 0.055 + 0.03 * distance, 4)
    heat = taper * hot_side * (2.5 * upper + 0.87 * lower + 0.90 * plane)
    # A narrow photon ring and local bloom give the shadow a sharply legible edge.
    edge = abs(radius - 1)
    rim_light = 0.72 + 0.28 * cos(angle + 2.1)
    heat += rim_light * (2.65 * exp(-edge * 67) + 0.61 * exp(-edge * 8))
    heat += 0.10 * exp(-((radius - 1.16) / 0.55) ** 2)
    heat *= smooth(0.982, 1.002, radius)

    glow = 1 - exp(-1.6 * heat)
    shadow = 1 - smooth(0.99, 1.05, radius)
    alpha = glow + shadow * (1 - glow)
    if alpha < 0.002:
        return (0, 0, 0, 0)
    # Map the brightest filaments from copper to BEST gold to warm ivory.
    light = (242 + 13 * (1 - exp(-heat)),
             135 + 118 * (1 - exp(-0.91 * heat)),
             70 + 177 * (1 - exp(-0.60 * heat)))
    rgb = [round((c * glow + dark * shadow * (1 - glow)) / alpha)
           for c, dark in zip(light, (6, 5, 6))]
    return (*rgb, round(255 * alpha))


if __name__ == "__main__":
    width, height, radius = 1152, 540, 120
    tilt = -0.20
    image = Image.new("RGBA", (width, height))
    output = image.load()
    for row in range(height):
        dy = (row + 0.5 - height / 2) / radius
        for col in range(width):
            dx = (col + 0.5 - width / 2) / radius
            output[col, row] = pixel(dx * cos(tilt) + dy * sin(tilt),
                                     dy * cos(tilt) - dx * sin(tilt))
    destination = Path(__file__).resolve().parents[2] / "assets/opening/black-hole.webp"
    image.save(destination, quality=91, method=6)
