'use client';

import React from 'react';
import { Drawer, Timeline, Tag, Empty } from 'antd';
import dayjs from 'dayjs';
import { useGetFineHistoryQuery } from '../api/fines.api';

interface FineHistoryDrawerProps {
  fineId: number | null;
  open: boolean;
  onClose: () => void;
}

const ACTION_META: Record<string, { label: string; color: string }> = {
  create: { label: 'Створено', color: 'green' },
  update: { label: 'Змінено', color: 'blue' },
  delete: { label: 'Видалено', color: 'red' },
};

const FIELD_LABELS: Record<string, string> = {
  description: 'Опис',
  amount: 'Сума',
};

export const FineHistoryDrawer: React.FC<FineHistoryDrawerProps> = ({ fineId, open, onClose }) => {
  const { data: history = [], isFetching } = useGetFineHistoryQuery(fineId as number, {
    skip: !open || fineId == null,
  });

  return (
    <Drawer title={`Історія штрафу #${fineId ?? ''}`} open={open} onClose={onClose} size={420}>
      {!isFetching && history.length === 0 ? (
        <Empty description="Історія відсутня" />
      ) : (
        <Timeline
          items={history.map((h) => {
            const meta = ACTION_META[String(h.action)] ?? {
              label: String(h.action),
              color: 'default',
            };
            const who = h.changedBy ? `${h.changedBy.name} ${h.changedBy.surname}` : 'Невідомо';
            return {
              color: meta.color,
              children: (
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <Tag color={meta.color}>{meta.label}</Tag>
                    <span className="text-xs text-gray-400">
                      {dayjs(h.createdAt).format('DD.MM.YYYY HH:mm')}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">{who}</span>
                  {h.changes &&
                    Object.entries(h.changes).map(([field, change]) => (
                      <div key={field} className="text-sm">
                        <span className="font-semibold">{FIELD_LABELS[field] ?? field}: </span>
                        {change?.before !== undefined && (
                          <span className="line-through text-gray-400 mr-1">
                            {String(change.before)}
                          </span>
                        )}
                        {change?.after !== undefined && (
                          <span className="text-brand-navy">{String(change.after)}</span>
                        )}
                      </div>
                    ))}
                </div>
              ),
            };
          })}
        />
      )}
    </Drawer>
  );
};
