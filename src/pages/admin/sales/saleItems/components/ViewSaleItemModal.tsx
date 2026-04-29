import React from "react";
import { Modal, Descriptions } from "antd";
import {
  GetSaleItemForViewDto,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface ViewSaleItemModalProps {
  visible: boolean;
  onClose: () => void;
  data?: GetSaleItemForViewDto;
}

const ViewSaleItemModal: React.FC<ViewSaleItemModalProps> = ({
  visible,
  onClose,
  data,
}) => {
  if (!data) {
    return null;
  }

  return (
    <Modal
      title={L("ViewSaleItem")}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Descriptions bordered column={1}>
                <Descriptions.Item label={L("Qty")}>
          {data.saleItem?.qty}
        </Descriptions.Item>
        <Descriptions.Item label={L("UnitPrice")}>
          {data.saleItem?.unitPrice}
        </Descriptions.Item>
        <Descriptions.Item label={L("LineTotal")}>
          {data.saleItem?.lineTotal}
        </Descriptions.Item>

                <Descriptions.Item label={L("Product") + " - " + L("Name")}>
          {data.productName}
        </Descriptions.Item>
        <Descriptions.Item label={L("ProductVariant") + " - " + L("DisplayProperty")}>
          {data.productVariantDisplayProperty}
        </Descriptions.Item>
        <Descriptions.Item label={L("Sale") + " - " + L("ReceiptNo")}>
          {data.saleReceiptNo}
        </Descriptions.Item>

      </Descriptions>
    </Modal>
  );
};

export default ViewSaleItemModal;
