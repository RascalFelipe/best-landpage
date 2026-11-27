// Keep the calendar example playable on any visit. Only this embedded document uses the sample date.
(() => {
  const NativeDate = window.Date, start=NativeDate.now(), sample=NativeDate.parse('2026-11-19T10:45:00-03:00');
  class DemoDate extends NativeDate {
    constructor(...parts){if(parts.length)super(...parts);else super(DemoDate.now());}
    static now(){return sample+NativeDate.now()-start;}
  }
  window.Date=DemoDate;
})();
