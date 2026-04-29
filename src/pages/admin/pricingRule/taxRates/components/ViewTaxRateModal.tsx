import React from "react";
import { Modal, Descriptions } from "antd";
import {
  GetTaxRateForViewDto,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface ViewTaxRateModalProps {
  visible: boolean;
  onClose: () => void;
  data?: GetTaxRateForViewDto;
}

const ViewTaxRateModal: React.FC<ViewTaxRateModalProps> = ({
  visible,
  onClose,
  data,
}) => {
  if (!data) {
    return null;
  }

  return (
    <Modal
      title={L("ViewTaxRate")}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Descriptions bordered column={1}>
                <Descriptions.Item label={L("Name")}>
          {data.taxRate?.name}
        </Descriptions.Item>
        <Descriptions.Item label={L("Rate")}>
          {data.taxRate?.rate}
        </Descriptions.Item>

        
      </Descriptions>
    </Modal>
  );
};

export default ViewTaxRateModal;
