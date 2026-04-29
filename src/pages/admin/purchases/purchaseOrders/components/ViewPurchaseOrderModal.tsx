import React from "react";
import { Modal, Descriptions } from "antd";
import {
  GetPurchaseOrderForViewDto,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface ViewPurchaseOrderModalProps {
  visible: boolean;
  onClose: () => void;
  data?: GetPurchaseOrderForViewDto;
}

const ViewPurchaseOrderModal: React.FC<ViewPurchaseOrderModalProps> = ({
  visible,
  onClose,
  data,
}) => {
  if (!data) {
    return null;
  }

  return (
    <Modal
      title={L("ViewPurchaseOrder")}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Descriptions bordered column={1}>
                <Descriptions.Item label={L("Status")}>
          {data.purchaseOrder?.status}
        </Descriptions.Item>
        <Descriptions.Item label={L("TotalAmount")}>
          {data.purchaseOrder?.totalAmount}
        </Descriptions.Item>

                <Descriptions.Item label={L("Store") + " - " + L("Name")}>
          {data.storeName}
        </Descriptions.Item>
        <Descriptions.Item label={L("Supplier") + " - " + L("Name")}>
          {data.supplierName}
        </Descriptions.Item>

      </Descriptions>
    </Modal>
  );
};

export default ViewPurchaseOrderModal;
