import React, { useEffect, useState } from "react";
import { Modal, Form, App, Input, InputNumber } from "antd";
import { useServiceProxy } from "@/api/service-proxy-factory";
import {
  CompanySettingDto,
  CreateOrEditCompanySettingDto,
  CompanySettingsServiceProxy,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface CreateOrEditCompanySettingModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  companySettingId?: number;
}

const CreateOrEditCompanySettingModal: React.FC<
  CreateOrEditCompanySettingModalProps
> = ({ visible, onClose, onSaved, companySettingId }) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const companySettingsService = useServiceProxy(CompanySettingsServiceProxy, []);
  
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  
  
  

  const isEditMode = companySettingId !== undefined;

  useEffect(() => {
    if (visible) {
      if (isEditMode) {
        loadEntity();
      } else {
        form.resetFields();
        resetLookups();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, companySettingId]);

  const loadEntity = async () => {
    setLoading(true);
    try {
      const result = await companySettingsService.getCompanySettingForEdit(companySettingId!);
      form.setFieldsValue(result.companySetting);
      
      
      
      
    } finally {
      setLoading(false);
    }
  };

  const resetLookups = () => {
    
  };

  const save = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      const dto = new CreateOrEditCompanySettingDto({
        ...values,
        
        
        
        id: companySettingId,
      });

      await companySettingsService.createOrEdit(dto);
      message.success(L("SavedSuccessfully"));
      onSaved();
      onClose();
    } catch (error) {
      // Form validation error
    } finally {
      setSaving(false);
    }
  };

  

  return (
    <>
      <Modal
        title={isEditMode ? L("EditCompanySetting") : L("CreateNewCompanySetting")}
        open={visible}
        onCancel={onClose}
        onOk={save}
        confirmLoading={saving}
        destroyOnHidden
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          disabled={loading}
        >
                    <Form.Item
            className="my-5"
            label={L("MultiStore")}
            name="multiStore"
            valuePropName="checked"
          >
            <div className="form-check form-check-custom form-check-solid">
              <input type="checkbox" className="form-check-input" />
            </div>
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("ProductVariants")}
            name="productVariants"
            valuePropName="checked"
          >
            <div className="form-check form-check-custom form-check-solid">
              <input type="checkbox" className="form-check-input" />
            </div>
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("WeightBasedProducts")}
            name="weightBasedProducts"
            valuePropName="checked"
          >
            <div className="form-check form-check-custom form-check-solid">
              <input type="checkbox" className="form-check-input" />
            </div>
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("ExpiryTracking")}
            name="expiryTracking"
            valuePropName="checked"
          >
            <div className="form-check form-check-custom form-check-solid">
              <input type="checkbox" className="form-check-input" />
            </div>
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("LoyaltyPoints")}
            name="loyaltyPoints"
            valuePropName="checked"
          >
            <div className="form-check form-check-custom form-check-solid">
              <input type="checkbox" className="form-check-input" />
            </div>
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("OfflineAllowedDays")}
            name="offlineAllowedDays"
            rules={[]}
          >
            <InputNumber className="form-control w-100" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("PrimaryColor")}
            name="primaryColor"
            rules={[]}
          >
            <Input className="form-control" />
          </Form.Item>

          
          
        </Form>
      </Modal>
      
    </>
  );
};

export default CreateOrEditCompanySettingModal;
