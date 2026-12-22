import React from 'react';
import {
  differenceInDays,
  startOfToday,
  startOfDay,
  isValid,
  isYesterday,
  startOfYesterday,
  isAfter,
  isSameDay,
} from 'date-fns';
import { startOfTodayInTimezone, parseStartAndEndDate, isIncludeTodayRangeOverLimit } from './utils';
import RelativeRangeBody from './RelativeRangeBody';
import RelativeRangeHeader from './RelativeRangeHeader';
import InnerRangePanel from './InnerRangePanel';
import { RangePickerProps } from './interfaces';

function RelativeRangePciker({
  disabledDate,
  timeRange,
  onSelect,
  onCancel,
  NotAvailableToday,
  maxIncludeTodayDays,
  ...rest
}: RangePickerProps) {
  const defaultDates = parseStartAndEndDate(timeRange ?? 'day:2,1');
  const [dates, setDates] = React.useState<[Date, Date]>(defaultDates as [Date, Date]);
  const [endDateHidden, setEndDateHidden] = React.useState<boolean>(isYesterday(dates[1]));
  const currentRangeOverLimit = isIncludeTodayRangeOverLimit(dates[0], dates[1], maxIncludeTodayDays);
  const handleDisabledDate = (current: Date, index?: number) =>
    disabledDate?.(current) ||
    isAfter(startOfDay(current), endDateHidden || NotAvailableToday ? startOfYesterday() : startOfToday()) ||
    (!endDateHidden &&
      index === 1 &&
      isSameDay(current, startOfToday()) &&
      isIncludeTodayRangeOverLimit(dates[0], startOfTodayInTimezone(), maxIncludeTodayDays));
  const handleOnOK = () => {
    onSelect(`day:${differenceInDays(startOfTodayInTimezone(), dates[0]) + 1},${differenceInDays(startOfTodayInTimezone(), dates[1])}`);
  };
  return (
    <InnerRangePanel
      data-testid="relative-range-picker"
      disableOK={!isValid(dates[0]) || !isValid(dates[1]) || currentRangeOverLimit}
      header={
        <RelativeRangeHeader
          dateRange={dates}
          onRangeChange={setDates}
          onModeChange={setEndDateHidden}
          maxIncludeTodayDays={maxIncludeTodayDays}
        />
      }
      body={
        <RelativeRangeBody
          dateRange={dates}
          fixedMode={endDateHidden}
          disabledDate={handleDisabledDate}
          onRangeChange={setDates}
        />
      }
      onCancel={onCancel}
      onOK={handleOnOK}
      {...rest}
    />
  );
}

export default RelativeRangePciker;
