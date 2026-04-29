import React from "react";
import { Modal, Descriptions } from "antd";
import {
  GetDiscountRuleForViewDto,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface ViewDiscountRuleModalProps {
  visible: boolean;
  onClose: () => void;
  data?: GetDiscountRuleForViewDto;
}

const ViewDiscountRuleModal: React.FC<ViewDiscountRuleModalProps> = ({
  visible,
  onClose,
  data,
}) => {
  if (!data) {
    return null;
  }

  return (
    <Modal
      title={L("ViewDiscountRule")}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Descriptions bordered column={1}>
                <Descriptions.Item label={L("Code")}>
          {data.discountRule?.code}
        </Descriptions.Item>
        <Descriptions.Item label={L("Type")}>
          {data.discountRule?.type}
        </Descriptions.Item>
        <Descriptions.Item label={L("Value")}>
          {data.discountRule?.value}
        </Descriptions.Item>
        <Descriptions.Item label={L("MinOrderAmt")}>
          {data.discountRule?.minOrderAmt}
        </Descriptions.Item>

        
      </Descriptions>
    </Modal>
  );
};

export default ViewDiscountRuleModal;
