import React from "react";
import { Modal, Descriptions } from "antd";
import {
  GetStockMovementForViewDto,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface ViewStockMovementModalProps {
  visible: boolean;
  onClose: () => void;
  data?: GetStockMovementForViewDto;
}

const ViewStockMovementModal: React.FC<ViewStockMovementModalProps> = ({
  visible,
  onClose,
  data,
}) => {
  if (!data) {
    return null;
  }

  return (
    <Modal
      title={L("ViewStockMovement")}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Descriptions bordered column={1}>
                <Descriptions.Item label={L("Type")}>
          {data.stockMovement?.type}
        </Descriptions.Item>
        <Descriptions.Item label={L("Qty")}>
          {data.stockMovement?.qty}
        </Descriptions.Item>
        <Descriptions.Item label={L("ReferenceId")}>
          {data.stockMovement?.referenceId}
        </Descriptions.Item>

                <Descriptions.Item label={L("Store") + " - " + L("Name")}>
          {data.storeName}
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

export default ViewStockMovementModal;
