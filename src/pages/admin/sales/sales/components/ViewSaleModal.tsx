import React from "react";
import { Modal, Descriptions } from "antd";
import {
  GetSaleForViewDto,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface ViewSaleModalProps {
  visible: boolean;
  onClose: () => void;
  data?: GetSaleForViewDto;
}

const ViewSaleModal: React.FC<ViewSaleModalProps> = ({
  visible,
  onClose,
  data,
}) => {
  if (!data) {
    return null;
  }

  return (
    <Modal
      title={L("ViewSale")}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Descriptions bordered column={1}>
                <Descriptions.Item label={L("ReceiptNo")}>
          {data.sale?.receiptNo}
        </Descriptions.Item>
        <Descriptions.Item label={L("Subtotal")}>
          {data.sale?.subtotal}
        </Descriptions.Item>
        <Descriptions.Item label={L("DiscountAmount")}>
          {data.sale?.discountAmount}
        </Descriptions.Item>
        <Descriptions.Item label={L("TaxAmount")}>
          {data.sale?.taxAmount}
        </Descriptions.Item>
        <Descriptions.Item label={L("Total")}>
          {data.sale?.total}
        </Descriptions.Item>
        <Descriptions.Item label={L("LoyaltyPointsUsed")}>
          {data.sale?.loyaltyPointsUsed}
        </Descriptions.Item>
        <Descriptions.Item label={L("Status")}>
          {data.sale?.status}
        </Descriptions.Item>

                <Descriptions.Item label={L("Store") + " - " + L("Name")}>
          {data.storeName}
        </Descriptions.Item>
        <Descriptions.Item label={L("Customer") + " - " + L("Name")}>
          {data.customerName}
        </Descriptions.Item>
        <Descriptions.Item label={L("Shift") + " - " + L("DisplayProperty")}>
          {data.shiftDisplayProperty}
        </Descriptions.Item>

      </Descriptions>
    </Modal>
  );
};

export default ViewSaleModal;
