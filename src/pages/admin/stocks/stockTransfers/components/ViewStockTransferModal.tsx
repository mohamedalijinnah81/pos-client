import React from "react";
import { Modal, Descriptions } from "antd";
import {
  GetStockTransferForViewDto,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface ViewStockTransferModalProps {
  visible: boolean;
  onClose: () => void;
  data?: GetStockTransferForViewDto;
}

const ViewStockTransferModal: React.FC<ViewStockTransferModalProps> = ({
  visible,
  onClose,
  data,
}) => {
  if (!data) {
    return null;
  }

  return (
    <Modal
      title={L("ViewStockTransfer")}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Descriptions bordered column={1}>
                <Descriptions.Item label={L("Qty")}>
          {data.stockTransfer?.qty}
        </Descriptions.Item>

                <Descriptions.Item label={L("Store") + " - " + L("Name")}>
          {data.storeName}
        </Descriptions.Item>
        <Descriptions.Item label={L("Store2") + " - " + L("Name")}>
          {data.storeName2}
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

export default ViewStockTransferModal;
