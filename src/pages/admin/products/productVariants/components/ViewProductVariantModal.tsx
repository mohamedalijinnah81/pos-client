import React from "react";
import { Modal, Descriptions } from "antd";
import {
  GetProductVariantForViewDto,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface ViewProductVariantModalProps {
  visible: boolean;
  onClose: () => void;
  data?: GetProductVariantForViewDto;
}

const ViewProductVariantModal: React.FC<ViewProductVariantModalProps> = ({
  visible,
  onClose,
  data,
}) => {
  if (!data) {
    return null;
  }

  return (
    <Modal
      title={L("ViewProductVariant")}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Descriptions bordered column={1}>
                <Descriptions.Item label={L("Size")}>
          {data.productVariant?.size}
        </Descriptions.Item>
        <Descriptions.Item label={L("Color")}>
          {data.productVariant?.color}
        </Descriptions.Item>
        <Descriptions.Item label={L("Price")}>
          {data.productVariant?.price}
        </Descriptions.Item>
        <Descriptions.Item label={L("Barcode")}>
          {data.productVariant?.barcode}
        </Descriptions.Item>
        <Descriptions.Item label={L("Sku")}>
          {data.productVariant?.sku}
        </Descriptions.Item>

                <Descriptions.Item label={L("Product") + " - " + L("Name")}>
          {data.productName}
        </Descriptions.Item>

      </Descriptions>
    </Modal>
  );
};

export default ViewProductVariantModal;
