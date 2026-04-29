import React, { useEffect, useState } from "react";
import { Modal, Form, App, Input, InputNumber } from "antd";
import { useServiceProxy } from "@/api/service-proxy-factory";
import {
  DiscountRuleDto,
  CreateOrEditDiscountRuleDto,
  DiscountRulesServiceProxy,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface CreateOrEditDiscountRuleModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  discountRuleId?: number;
}

const CreateOrEditDiscountRuleModal: React.FC<
  CreateOrEditDiscountRuleModalProps
> = ({ visible, onClose, onSaved, discountRuleId }) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const discountRulesService = useServiceProxy(DiscountRulesServiceProxy, []);
  
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  
  
  

  const isEditMode = discountRuleId !== undefined;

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
  }, [visible, discountRuleId]);

  const loadEntity = async () => {
    setLoading(true);
    try {
      const result = await discountRulesService.getDiscountRuleForEdit(discountRuleId!);
      form.setFieldsValue(result.discountRule);
      
      
      
      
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

      const dto = new CreateOrEditDiscountRuleDto({
        ...values,
        
        
        
        id: discountRuleId,
      });

      await discountRulesService.createOrEdit(dto);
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
        title={isEditMode ? L("EditDiscountRule") : L("CreateNewDiscountRule")}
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
            label={L("Code")}
            name="code"
            rules={[]}
          >
            <Input className="form-control" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("Type")}
            name="type"
            rules={[]}
          >
            <select className="form-select">
                            <option value={0}>{L("Flat")}</option>

              <option value={1}>{L("Percentage")}</option>


            </select>
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("Value")}
            name="value"
            rules={[]}
          >
            <InputNumber className="form-control w-100" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("MinOrderAmt")}
            name="minOrderAmt"
            rules={[]}
          >
            <InputNumber className="form-control w-100" />
          </Form.Item>

          
          
        </Form>
      </Modal>
      
    </>
  );
};

export default CreateOrEditDiscountRuleModal;
