import has from 'lodash/has';
import { differenceInDays, isValid, startOfDay, sub } from 'date-fns';
import momentTZ from 'moment-timezone';
import moment from 'moment';
import { TimeMode } from './interfaces';
import { QUICK_MAPPING } from './constant';

momentTZ.tz.setDefault(localStorage.getItem('timezone') || Intl.DateTimeFormat().resolvedOptions().timeZone);

export const parseTimeMode = (timeRange: string | undefined, quickOptionsFilter?: any) => {
  if (!timeRange) {
    return undefined;
  }

  if (
    (quickOptionsFilter && quickOptionsFilter({ value: timeRange })) ||
    (!quickOptionsFilter && has(QUICK_MAPPING, timeRange))
  ) {
    return 'quick';
  }
  const items = timeRange.split(':');
  switch (items[0]) {
    case 'since':
      return TimeMode.Since;
    case 'since-lt-today':
      return TimeMode.Since;
    case 'abs':
      return TimeMode.Absolute;
    case 'day':
      return TimeMode.Relative;
    default:
      return undefined;
  }
};

export const startOfTodayInTimezone = () =>
  new Date(
    momentTZ
      .tz(
        `${momentTZ
          .tz(new Date(), localStorage.getItem('timezone') || Intl.DateTimeFormat().resolvedOptions().timeZone)
          .format()
          .substring(0, 10)} 00:00:00`,
        localStorage.getItem('timezone') || Intl.DateTimeFormat().resolvedOptions().timeZone
      )
      .format()
  );
export const startOfYesterdayInTimezone = () => sub(startOfTodayInTimezone(), { days: 1 });

export const parseStartAndEndDate = (timeRange: string | undefined): [Date | undefined, Date | undefined] => {
  if (!timeRange || timeRange.split(':').length !== 2) {
    return [undefined, undefined];
  }
  const items = timeRange.split(':');
  const times = items[1].split(',').map((str) => parseInt(str, 10));
  const today = startOfTodayInTimezone();
  const yesterday = startOfYesterdayInTimezone();
  if (items[0] === 'since') {
    if (times.length === 1) {
      return [new Date(times[0]), today];
    }
    return [new Date(times[0]), sub(today, { days: times[1] })];
  }
  if (items[0] === 'since-lt-today') {
    if (times.length === 1) {
      return [new Date(times[0]), yesterday];
    }
    return [new Date(times[0]), sub(yesterday, { days: times[1] })];
  }
  if (items[0] === 'abs') {
    return [new Date(times[0]), new Date(times[1])];
  }
  if (items[0] === 'day') {
    return [sub(today, { days: times[0] - 1 }), sub(today, { days: times[1] })];
  }
  return [undefined, undefined];
};

export const parseQuickDate = (timeRange: string | undefined): [Date | undefined, Date | undefined] => {
  if (!timeRange || timeRange.split(':').length !== 2) {
    return [undefined, undefined];
  }
  const items = timeRange.split(':');
  const times = items[1].split(',').map((str) => parseInt(str, 10));
  const today = startOfTodayInTimezone();

  if (items[0] === 'day') {
    return [sub(today, { days: times[0] - 1 }), sub(today, { days: times[1] })];
  }
  if (items[0] === 'week-lt-today') {
    return [
      moment()
        .subtract(times[0] - 1, 'week')
        .startOf('isoWeek')
        .toDate(),
      String(times[1]) === '0'
        ? moment().subtract(1, 'day').endOf('day').toDate()
        : moment()
            .subtract(times[0] - 1, 'week')
            .endOf('isoWeek')
            .toDate(),
    ];
  }
  if (items[0] === 'month-lt-today') {
    return [
      moment()
        .subtract(times[0] - 1, 'month')
        .startOf('month')
        .toDate(),
      String(times[1]) === '0'
        ? moment().subtract(1, 'day').endOf('day').toDate()
        : moment()
            .subtract(times[0] - 1, 'month')
            .endOf('month')
            .toDate(),
    ];
  }
  if (items[0] === 'quarter-lt-today') {
    return [
      moment()
        .subtract(times[0] - 1, 'quarter')
        .startOf('quarter')
        .toDate(),
      String(times[1]) === '0'
        ? moment().subtract(1, 'day').endOf('day').toDate()
        : moment()
            .subtract(times[0] - 1, 'quarter')
            .endOf('quarter')
            .toDate(),
    ];
  }
  if (items[0] === 'year-lt-today') {
    return [
      moment()
        .subtract(times[0] - 1, 'year')
        .startOf('year')
        .toDate(),
      String(times[1]) === '0'
        ? moment().subtract(1, 'day').endOf('day').toDate()
        : moment()
            .subtract(times[0] - 1, 'year')
            .endOf('year')
            .toDate(),
    ];
  }
  if (items[0] === 'week') {
    return [
      moment()
        .subtract(times[0] - 1, 'week')
        .startOf('isoWeek')
        .toDate(),
      String(times[1]) === '0'
        ? moment().endOf('day').toDate()
        : moment()
            .subtract(times[0] - 1, 'week')
            .endOf('isoWeek')
            .toDate(),
    ];
  }
  if (items[0] === 'month') {
    return [
      moment()
        .subtract(times[0] - 1, 'month')
        .startOf('month')
        .toDate(),
      String(times[1]) === '0'
        ? moment().endOf('day').toDate()
        : moment()
            .subtract(times[0] - 1, 'month')
            .endOf('month')
            .toDate(),
    ];
  }
  if (items[0] === 'quarter') {
    return [
      moment()
        .subtract(times[0] - 1, 'quarter')
        .startOf('quarter')
        .toDate(),
      String(times[1]) === '0'
        ? moment().endOf('day').toDate()
        : moment()
            .subtract(times[0] - 1, 'quarter')
            .endOf('quarter')
            .toDate(),
    ];
  }
  if (items[0] === 'year') {
    return [
      moment()
        .subtract(times[0] - 1, 'year')
        .startOf('year')
        .toDate(),
      String(times[1]) === '0'
        ? moment().endOf('day').toDate()
        : moment()
            .subtract(times[0] - 1, 'year')
            .endOf('year')
            .toDate(),
    ];
  }
  return [undefined, undefined];
};

export const isMaxIncludeTodayDaysEnabled = (maxDays?: number): maxDays is number =>
  typeof maxDays === 'number' && Number.isInteger(maxDays) && maxDays > 0;

export const getRangeSpanDays = (start?: Date, end?: Date) => {
  if (!start || !end || !isValid(start) || !isValid(end)) {
    return 0;
  }
  return differenceInDays(startOfDay(end), startOfDay(start)) + 1;
};

export const isRangeIncludeToday = (end?: Date) =>
  !!end && isValid(end) && startOfDay(end).getTime() >= startOfTodayInTimezone().getTime();

export const isIncludeTodayRangeOverLimit = (start?: Date, end?: Date, maxDays?: number) =>
  isMaxIncludeTodayDaysEnabled(maxDays) && isRangeIncludeToday(end) && getRangeSpanDays(start, end) > maxDays;

export const getQuickOptionDateRange = (value: string): [Date | undefined, Date | undefined] => {
  if (!value) {
    return [undefined, undefined];
  }
  const items = value.split(':');
  if (items[0] === 'hour' && items.length === 2) {
    const times = items[1].split(',').map((str) => parseInt(str, 10));
    const end = new Date();
    const start = sub(end, { hours: times[0] - times[1] });
    return [start, end];
  }
  return parseQuickDate(value);
};

export const parseFixedMode = (timeRange: string | undefined) => {
  if (!timeRange || timeRange.split(':').length !== 2) {
    return false;
  }
  const items = timeRange.split(':');
  const times = items[1].split(',');
  if (items[0] === 'since') {
    if (times.length === 1 || times[1] === '0') {
      return 'today';
    }
    return 'yesterday';
  }
  if (items[0] === 'day' && times[1] === '1') {
    return 'yesterday';
  }
  return false;
};

export default {
  parseTimeMode,
  parseStartAndEndDate,
};
