import React from "react";
import { Modal, Descriptions } from "antd";
import {
  GetShiftForViewDto,
} from "@api/generated/service-proxies";
import L from "@/lib/L";
import dayjs from "dayjs";

interface ViewShiftModalProps {
  visible: boolean;
  onClose: () => void;
  data?: GetShiftForViewDto;
}

const ViewShiftModal: React.FC<ViewShiftModalProps> = ({
  visible,
  onClose,
  data,
}) => {
  if (!data) {
    return null;
  }

  return (
    <Modal
      title={L("ViewShift")}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Descriptions bordered column={1}>
                <Descriptions.Item label={L("OpenedAt")}>
          {data.shift?.openedAt
            ? dayjs(data.shift?.openedAt).format("L LT")
            : "-"}
        </Descriptions.Item>
        <Descriptions.Item label={L("ClosedAt")}>
          {data.shift?.closedAt
            ? dayjs(data.shift?.closedAt).format("L LT")
            : "-"}
        </Descriptions.Item>
        <Descriptions.Item label={L("OpeningFloat")}>
          {data.shift?.openingFloat}
        </Descriptions.Item>
        <Descriptions.Item label={L("ClosingCash")}>
          {data.shift?.closingCash}
        </Descriptions.Item>
        <Descriptions.Item label={L("Status")}>
          {data.shift?.status}
        </Descriptions.Item>

                <Descriptions.Item label={L("Store") + " - " + L("Name")}>
          {data.storeName}
        </Descriptions.Item>

      </Descriptions>
    </Modal>
  );
};

export default ViewShiftModal;
