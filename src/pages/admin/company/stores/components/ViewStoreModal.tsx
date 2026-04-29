import React from "react";
import { Modal, Descriptions } from "antd";
import {
  GetStoreForViewDto,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface ViewStoreModalProps {
  visible: boolean;
  onClose: () => void;
  data?: GetStoreForViewDto;
}

const ViewStoreModal: React.FC<ViewStoreModalProps> = ({
  visible,
  onClose,
  data,
}) => {
  if (!data) {
    return null;
  }

  return (
    <Modal
      title={L("ViewStore")}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Descriptions bordered column={1}>
                <Descriptions.Item label={L("Name")}>
          {data.store?.name}
        </Descriptions.Item>
        <Descriptions.Item label={L("Address")}>
          {data.store?.address}
        </Descriptions.Item>
        <Descriptions.Item label={L("Phone")}>
          {data.store?.phone}
        </Descriptions.Item>
        <Descriptions.Item label={L("IsActive")}>
          {data.store?.isActive ? (
            <i className="fa fa-check-circle text-success" />
          ) : (
            <i className="fa fa-times-circle text-muted" />
          )}
        </Descriptions.Item>

        
      </Descriptions>
    </Modal>
  );
};

export default ViewStoreModal;
