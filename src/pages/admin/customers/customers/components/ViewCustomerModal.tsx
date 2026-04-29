import React from "react";
import { Modal, Descriptions } from "antd";
import {
  GetCustomerForViewDto,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface ViewCustomerModalProps {
  visible: boolean;
  onClose: () => void;
  data?: GetCustomerForViewDto;
}

const ViewCustomerModal: React.FC<ViewCustomerModalProps> = ({
  visible,
  onClose,
  data,
}) => {
  if (!data) {
    return null;
  }

  return (
    <Modal
      title={L("ViewCustomer")}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Descriptions bordered column={1}>
                <Descriptions.Item label={L("Name")}>
          {data.customer?.name}
        </Descriptions.Item>
        <Descriptions.Item label={L("Phone")}>
          {data.customer?.phone}
        </Descriptions.Item>
        <Descriptions.Item label={L("LoyaltyPoints")}>
          {data.customer?.loyaltyPoints}
        </Descriptions.Item>

        
      </Descriptions>
    </Modal>
  );
};

export default ViewCustomerModal;
