import React from "react";
import { Modal, Descriptions } from "antd";
import {
  GetCompanySettingForViewDto,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface ViewCompanySettingModalProps {
  visible: boolean;
  onClose: () => void;
  data?: GetCompanySettingForViewDto;
}

const ViewCompanySettingModal: React.FC<ViewCompanySettingModalProps> = ({
  visible,
  onClose,
  data,
}) => {
  if (!data) {
    return null;
  }

  return (
    <Modal
      title={L("ViewCompanySetting")}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Descriptions bordered column={1}>
                <Descriptions.Item label={L("MultiStore")}>
          {data.companySetting?.multiStore ? (
            <i className="fa fa-check-circle text-success" />
          ) : (
            <i className="fa fa-times-circle text-muted" />
          )}
        </Descriptions.Item>
        <Descriptions.Item label={L("ProductVariants")}>
          {data.companySetting?.productVariants ? (
            <i className="fa fa-check-circle text-success" />
          ) : (
            <i className="fa fa-times-circle text-muted" />
          )}
        </Descriptions.Item>
        <Descriptions.Item label={L("WeightBasedProducts")}>
          {data.companySetting?.weightBasedProducts ? (
            <i className="fa fa-check-circle text-success" />
          ) : (
            <i className="fa fa-times-circle text-muted" />
          )}
        </Descriptions.Item>
        <Descriptions.Item label={L("ExpiryTracking")}>
          {data.companySetting?.expiryTracking ? (
            <i className="fa fa-check-circle text-success" />
          ) : (
            <i className="fa fa-times-circle text-muted" />
          )}
        </Descriptions.Item>
        <Descriptions.Item label={L("LoyaltyPoints")}>
          {data.companySetting?.loyaltyPoints ? (
            <i className="fa fa-check-circle text-success" />
          ) : (
            <i className="fa fa-times-circle text-muted" />
          )}
        </Descriptions.Item>
        <Descriptions.Item label={L("OfflineAllowedDays")}>
          {data.companySetting?.offlineAllowedDays}
        </Descriptions.Item>
        <Descriptions.Item label={L("PrimaryColor")}>
          {data.companySetting?.primaryColor}
        </Descriptions.Item>

        
      </Descriptions>
    </Modal>
  );
};

export default ViewCompanySettingModal;
