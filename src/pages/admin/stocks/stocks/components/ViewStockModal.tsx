import React from "react";
import { Modal, Descriptions } from "antd";
import {
  GetStockForViewDto,
} from "@api/generated/service-proxies";
import L from "@/lib/L";
import dayjs from "dayjs";

interface ViewStockModalProps {
  visible: boolean;
  onClose: () => void;
  data?: GetStockForViewDto;
}

const ViewStockModal: React.FC<ViewStockModalProps> = ({
  visible,
  onClose,
  data,
}) => {
  if (!data) {
    return null;
  }

  return (
    <Modal
      title={L("ViewStock")}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Descriptions bordered column={1}>
                <Descriptions.Item label={L("Qty")}>
          {data.stock?.qty}
        </Descriptions.Item>
        <Descriptions.Item label={L("ExpiryDate")}>
          {data.stock?.expiryDate
            ? dayjs(data.stock?.expiryDate).format("L LT")
            : "-"}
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

export default ViewStockModal;
