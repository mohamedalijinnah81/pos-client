import React from "react";
import { Modal, Descriptions } from "antd";
import {
  GetProductForViewDto,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface ViewProductModalProps {
  visible: boolean;
  onClose: () => void;
  data?: GetProductForViewDto;
}

const ViewProductModal: React.FC<ViewProductModalProps> = ({
  visible,
  onClose,
  data,
}) => {
  if (!data) {
    return null;
  }

  return (
    <Modal
      title={L("ViewProduct")}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Descriptions bordered column={1}>
                <Descriptions.Item label={L("Name")}>
          {data.product?.name}
        </Descriptions.Item>
        <Descriptions.Item label={L("Barcode")}>
          {data.product?.barcode}
        </Descriptions.Item>
        <Descriptions.Item label={L("Category")}>
          {data.product?.category}
        </Descriptions.Item>
        <Descriptions.Item label={L("BasePrice")}>
          {data.product?.basePrice}
        </Descriptions.Item>
        <Descriptions.Item label={L("IsWeightBased")}>
          {data.product?.isWeightBased ? (
            <i className="fa fa-check-circle text-success" />
          ) : (
            <i className="fa fa-times-circle text-muted" />
          )}
        </Descriptions.Item>
        <Descriptions.Item label={L("Unit")}>
          {data.product?.unit}
        </Descriptions.Item>

                <Descriptions.Item label={L("TaxRate") + " - " + L("Name")}>
          {data.taxRateName}
        </Descriptions.Item>

      </Descriptions>
    </Modal>
  );
};

export default ViewProductModal;
