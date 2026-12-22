import React from 'react';
import { usePrefixCls, useLocale } from '@gio-design/utils';
import { PlusOutlined } from '@gio-design/icons';
import { differenceInDays, startOfDay, startOfToday, subDays } from 'date-fns';
import Button from '../button';
import Input from '../input';
import { RelativeRangeHeaderProps } from './interfaces';
import defaultLocale from './locales/zh-CN';
import { isMaxIncludeTodayDaysEnabled } from './utils';

const convertDateToDays = (date: Date | undefined, defaultValue: number) =>
  date ? differenceInDays(startOfToday(), startOfDay(date)) : defaultValue;

function RelativeRangeHeader({
  dateRange,
  onRangeChange,
  onModeChange,
  maxIncludeTodayDays,
}: RelativeRangeHeaderProps) {
  const [startDays, setStartDays] = React.useState<number>(convertDateToDays(dateRange[0], 2));
  const [endDays, setEndDays] = React.useState<number>(convertDateToDays(dateRange[1], 1));
  const [endDaysHidden, setEndDaysHidden] = React.useState(endDays === 1);

  const locale = useLocale('StaticPastTimePicker');

  const { lastText, dayText, endDayText, ToText } = {
    ...defaultLocale,
    ...locale,
  };

  const basePrefixCls = usePrefixCls('range-panel__header');
  const setRange = (start: number, end: number) => {
    const startDate = subDays(startOfToday(), start);
    const endDate = subDays(startOfToday(), end);
    onRangeChange([startDate, endDate]);
  };

  const renderDuration = () => {
    const duration = endDays === 1 ? startDays : startDays - endDays;
    return (
      <>
        <span className={`${basePrefixCls}__text`}>{lastText}</span>
        <span className={`${basePrefixCls}__input-number`} data-testid="duration">
          <Input.InputNumber
            min={1}
            max={9999}
            value={duration}
            onChange={(e) => {
              const value = parseInt(e.target.value, 10);
              if (value && value >= 1 && value <= 9999) {
                setRange(value + (endDays as number) - 1, endDays as number);
              }
            }}
            size="small"
          />
        </span>
        <span className={`${basePrefixCls}__text`}>{dayText}</span>
        <Button
          className={`${basePrefixCls}__button`}
          type="secondary"
          prefix={<PlusOutlined />}
          onClick={() => {
            setEndDaysHidden(false);
            onModeChange(false);
          }}
          size="small"
        >
          {endDayText}
        </Button>
      </>
    );
  };
  const renderRange = () => {
    const maxDays = isMaxIncludeTodayDaysEnabled(maxIncludeTodayDays) ? maxIncludeTodayDays : undefined;
    const todayEndDisabled = maxDays !== undefined && startDays + 1 > maxDays;
    const startDaysMax = endDays === 0 && maxDays !== undefined ? Math.min(10000, maxDays) : 10000;
    return (
      <>
        <span className={`${basePrefixCls}__text`}>{lastText}</span>
        <span data-testid="end-days">
          <Input.InputNumber
            min={todayEndDisabled ? 1 : 0}
            className={`${basePrefixCls}__input-number`}
            max={startDays - 1}
            value={endDays}
            onChange={(e) => {
              const value = parseInt(e.target.value, 10);
              if (!Number.isNaN(value) && value >= 0 && value < startDays && !(value === 0 && todayEndDisabled)) {
                setRange(startDays as number, value as number);
              }
            }}
            size="small"
          />
        </span>
        <span className={`${basePrefixCls}__text`}>{ToText}</span>
        <span data-testid="start-days">
          <Input.InputNumber
            min={endDays + 1}
            max={startDaysMax}
            className={`${basePrefixCls}__input-number`}
            value={startDays + 1}
            onChange={(e) => {
              const value = parseInt(e.target.value, 10);
              if (value && value > endDays && !(endDays === 0 && maxDays !== undefined && value > maxDays)) {
                setRange((value as number) - 1, endDays as number);
              }
            }}
            size="small"
          />
        </span>
        <span className={`${basePrefixCls}__text`}>{dayText}</span>
      </>
    );
  };

  React.useEffect(() => {
    const currentEndDays = convertDateToDays(dateRange[1], 1);
    setStartDays(convertDateToDays(dateRange[0], 2));
    setEndDays(currentEndDays);
  }, [dateRange]);

  return endDaysHidden ? renderDuration() : renderRange();
}

export default RelativeRangeHeader;
