import React, { useEffect, useState } from "react";
import { Modal, Form, App, Input, InputNumber } from "antd";
import { useServiceProxy } from "@/api/service-proxy-factory";
import {
  TaxRateDto,
  CreateOrEditTaxRateDto,
  TaxRatesServiceProxy,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface CreateOrEditTaxRateModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  taxRateId?: number;
}

const CreateOrEditTaxRateModal: React.FC<
  CreateOrEditTaxRateModalProps
> = ({ visible, onClose, onSaved, taxRateId }) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const taxRatesService = useServiceProxy(TaxRatesServiceProxy, []);
  
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  
  
  

  const isEditMode = taxRateId !== undefined;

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
  }, [visible, taxRateId]);

  const loadEntity = async () => {
    setLoading(true);
    try {
      const result = await taxRatesService.getTaxRateForEdit(taxRateId!);
      form.setFieldsValue(result.taxRate);
      
      
      
      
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

      const dto = new CreateOrEditTaxRateDto({
        ...values,
        
        
        
        id: taxRateId,
      });

      await taxRatesService.createOrEdit(dto);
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
        title={isEditMode ? L("EditTaxRate") : L("CreateNewTaxRate")}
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
            label={L("Name")}
            name="name"
            rules={[]}
          >
            <Input className="form-control" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("Rate")}
            name="rate"
            rules={[]}
          >
            <InputNumber className="form-control w-100" />
          </Form.Item>

          
          
        </Form>
      </Modal>
      
    </>
  );
};

export default CreateOrEditTaxRateModal;
