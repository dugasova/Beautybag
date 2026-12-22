import { Timestamp } from 'firebase/firestore';
import { useTranslation } from 'react-i18next';
import PageLoader from '../../../components/ui/PageLoader/PageLoader';
import type { IOrder } from '../../../types';

const statusConfig: Record<string, { key: string; cls: string }> = {
  pending: { key: 'pending', cls: 'status-pending' },
  processing: { key: 'processing', cls: 'status-processing' },
  shipped: { key: 'shipped', cls: 'status-shipped' },
  delivered: { key: 'delivered', cls: 'status-delivered' },
};

interface OrdersTabProps {
  orders: IOrder[];
  loading: boolean;
}

export default function OrdersTab({ orders, loading }: OrdersTabProps) {
  const { t } = useTranslation();

  if (loading) {
    return (
      <div className="orders-section">
        <PageLoader />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="orders-section">
        <p className="no-orders">{t('account.noOrders')}</p>
      </div>
    );
  }

  return (
    <div className="orders-section">
      <div className="orders-list">
        {orders.map(({ id, status, createdAt, items, totalPrice }) => {
          // Orders come from Firestore unchecked: a status outside statusConfig is shown as is, not crashed on.
          const statusKey = status || 'pending';
          const config = statusConfig[statusKey];
          const cls = config?.cls ?? '';
          const label = config ? t(`account.orderStatus.${config.key}`) : statusKey;
          return (
            <div key={id} className="order-card">
              <div className="order-header">
                <span className="order-id">#{id?.slice(0, 8)}</span>
                <span className={`order-status ${cls}`}>{label}</span>
                <span className="order-date">
                  {createdAt instanceof Timestamp
                    ? createdAt.toDate().toLocaleDateString()
                    : new Date(createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="order-items">
                {items.map(({ name, totalQuantity, price }, idx) => (
                  <div key={idx} className="order-item-row">
                    <span>
                      {t(name)} × {totalQuantity || 1}
                    </span>
                    <span>{(Number(price) || 0) * (Number(totalQuantity) || 1)} UAH</span>
                  </div>
                ))}
              </div>
              <div className="order-footer">
                <strong>
                  {t('cart.totalPrice')}: {Number(totalPrice) || 0} UAH
                </strong>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
