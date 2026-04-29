import React from "react";
import { Modal, Descriptions } from "antd";
import {
  GetSupplierForViewDto,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface ViewSupplierModalProps {
  visible: boolean;
  onClose: () => void;
  data?: GetSupplierForViewDto;
}

const ViewSupplierModal: React.FC<ViewSupplierModalProps> = ({
  visible,
  onClose,
  data,
}) => {
  if (!data) {
    return null;
  }

  return (
    <Modal
      title={L("ViewSupplier")}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Descriptions bordered column={1}>
                <Descriptions.Item label={L("Name")}>
          {data.supplier?.name}
        </Descriptions.Item>
        <Descriptions.Item label={L("Email")}>
          {data.supplier?.email}
        </Descriptions.Item>
        <Descriptions.Item label={L("Phone")}>
          {data.supplier?.phone}
        </Descriptions.Item>

        
      </Descriptions>
    </Modal>
  );
};

export default ViewSupplierModal;
