import React from "react";
import { Modal, Descriptions } from "antd";
import {
  GetPaymentForViewDto,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface ViewPaymentModalProps {
  visible: boolean;
  onClose: () => void;
  data?: GetPaymentForViewDto;
}

const ViewPaymentModal: React.FC<ViewPaymentModalProps> = ({
  visible,
  onClose,
  data,
}) => {
  if (!data) {
    return null;
  }

  return (
    <Modal
      title={L("ViewPayment")}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Descriptions bordered column={1}>
                <Descriptions.Item label={L("Method")}>
          {data.payment?.method}
        </Descriptions.Item>
        <Descriptions.Item label={L("Amount")}>
          {data.payment?.amount}
        </Descriptions.Item>

                <Descriptions.Item label={L("Sale") + " - " + L("ReceiptNo")}>
          {data.saleReceiptNo}
        </Descriptions.Item>

      </Descriptions>
    </Modal>
  );
};

export default ViewPaymentModal;
