import React, { useEffect, useState } from "react";
import { Modal, Form, App, Input, InputNumber } from "antd";
import { useServiceProxy } from "@/api/service-proxy-factory";
import {
  ProductDto,
  CreateOrEditProductDto,
  ProductsServiceProxy,
} from "@api/generated/service-proxies";
import L from "@/lib/L";
import TaxRateLookupTableModal from "./TaxRateLookupTableModal";

interface CreateOrEditProductModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  productId?: number;
}

const CreateOrEditProductModal: React.FC<
  CreateOrEditProductModalProps
> = ({ visible, onClose, onSaved, productId }) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const productsService = useServiceProxy(ProductsServiceProxy, []);
  
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
    const [taxRateId, setTaxRateId] = useState<number | undefined>();
  const [taxRateDisplayValue, setTaxRateDisplayValue] = useState("");
  const [taxRateLookupVisible, setTaxRateLookupVisible] = useState(false);

  
  

  const isEditMode = productId !== undefined;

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
  }, [visible, productId]);

  const loadEntity = async () => {
    setLoading(true);
    try {
      const result = await productsService.getProductForEdit(productId!);
      form.setFieldsValue(result.product);
      
            setTaxRateId(result.product.taxRateId);
      setTaxRateDisplayValue(result.taxRateName ?? "");

      
      
    } finally {
      setLoading(false);
    }
  };

  const resetLookups = () => {
        setTaxRateId(undefined);
    setTaxRateDisplayValue("");

  };

  const save = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      const dto = new CreateOrEditProductDto({
        ...values,
                taxRateId: taxRateId,

        
        
        id: productId,
      });

      await productsService.createOrEdit(dto);
      message.success(L("SavedSuccessfully"));
      onSaved();
      onClose();
    } catch (error) {
      // Form validation error
    } finally {
      setSaving(false);
    }
  };

    const openTaxRateLookup = () => {
    setTaxRateLookupVisible(true);
  };

  const onTaxRateSelected = (id: number, displayValue: string) => {
    setTaxRateId(id);
    setTaxRateDisplayValue(displayValue);
    setTaxRateLookupVisible(false);
  };


  return (
    <>
      <Modal
        title={isEditMode ? L("EditProduct") : L("CreateNewProduct")}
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
            label={L("Barcode")}
            name="barcode"
            rules={[]}
          >
            <Input className="form-control" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("Category")}
            name="category"
            rules={[]}
          >
            <Input className="form-control" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("BasePrice")}
            name="basePrice"
            rules={[]}
          >
            <InputNumber className="form-control w-100" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("IsWeightBased")}
            name="isWeightBased"
            valuePropName="checked"
          >
            <div className="form-check form-check-custom form-check-solid">
              <input type="checkbox" className="form-check-input" />
            </div>
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("Unit")}
            name="unit"
            rules={[]}
          >
            <Input className="form-control" />
          </Form.Item>

                    <Form.Item
            label={L("TaxRate")}
            className="mb-3"
          >
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                value={taxRateDisplayValue}
                readOnly
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={openTaxRateLookup}
              >
                <i className="fa fa-search"></i>
              </button>
            </div>
          </Form.Item>

          
        </Form>
      </Modal>
            <TaxRateLookupTableModal
        visible={taxRateLookupVisible}
        onClose={() => setTaxRateLookupVisible(false)}
        onSelect={onTaxRateSelected}
      />

    </>
  );
};

export default CreateOrEditProductModal;
