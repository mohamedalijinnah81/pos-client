import React from "react";
import { Modal, Descriptions } from "antd";
import {
  GetPurchaseOrderItemForViewDto,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface ViewPurchaseOrderItemModalProps {
  visible: boolean;
  onClose: () => void;
  data?: GetPurchaseOrderItemForViewDto;
}

const ViewPurchaseOrderItemModal: React.FC<ViewPurchaseOrderItemModalProps> = ({
  visible,
  onClose,
  data,
}) => {
  if (!data) {
    return null;
  }

  return (
    <Modal
      title={L("ViewPurchaseOrderItem")}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Descriptions bordered column={1}>
                <Descriptions.Item label={L("Qty")}>
          {data.purchaseOrderItem?.qty}
        </Descriptions.Item>
        <Descriptions.Item label={L("CostPrice")}>
          {data.purchaseOrderItem?.costPrice}
        </Descriptions.Item>

                <Descriptions.Item label={L("Product") + " - " + L("Name")}>
          {data.productName}
        </Descriptions.Item>
        <Descriptions.Item label={L("ProductVariant") + " - " + L("DisplayProperty")}>
          {data.productVariantDisplayProperty}
        </Descriptions.Item>

      </Descriptions>
    </Modal>
  );
};

export default ViewPurchaseOrderItemModal;
