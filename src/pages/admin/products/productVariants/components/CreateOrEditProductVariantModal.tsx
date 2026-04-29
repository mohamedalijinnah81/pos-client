import React, { useEffect, useState } from "react";
import { Modal, Form, App, Input, InputNumber } from "antd";
import { useServiceProxy } from "@/api/service-proxy-factory";
import {
  ProductVariantDto,
  CreateOrEditProductVariantDto,
  ProductVariantsServiceProxy,
} from "@api/generated/service-proxies";
import L from "@/lib/L";
import ProductLookupTableModal from "./ProductLookupTableModal";

interface CreateOrEditProductVariantModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  productVariantId?: number;
}

const CreateOrEditProductVariantModal: React.FC<
  CreateOrEditProductVariantModalProps
> = ({ visible, onClose, onSaved, productVariantId }) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const productVariantsService = useServiceProxy(ProductVariantsServiceProxy, []);
  
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
    const [productId, setProductId] = useState<number | undefined>();
  const [productDisplayValue, setProductDisplayValue] = useState("");
  const [productLookupVisible, setProductLookupVisible] = useState(false);

  
  

  const isEditMode = productVariantId !== undefined;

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
  }, [visible, productVariantId]);

  const loadEntity = async () => {
    setLoading(true);
    try {
      const result = await productVariantsService.getProductVariantForEdit(productVariantId!);
      form.setFieldsValue(result.productVariant);
      
            setProductId(result.productVariant.productId);
      setProductDisplayValue(result.productName ?? "");

      
      
    } finally {
      setLoading(false);
    }
  };

  const resetLookups = () => {
        setProductId(undefined);
    setProductDisplayValue("");

  };

  const save = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      const dto = new CreateOrEditProductVariantDto({
        ...values,
                productId: productId,

        
        
        id: productVariantId,
      });

      await productVariantsService.createOrEdit(dto);
      message.success(L("SavedSuccessfully"));
      onSaved();
      onClose();
    } catch (error) {
      // Form validation error
    } finally {
      setSaving(false);
    }
  };

    const openProductLookup = () => {
    setProductLookupVisible(true);
  };

  const onProductSelected = (id: number, displayValue: string) => {
    setProductId(id);
    setProductDisplayValue(displayValue);
    setProductLookupVisible(false);
  };


  return (
    <>
      <Modal
        title={isEditMode ? L("EditProductVariant") : L("CreateNewProductVariant")}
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
            label={L("Size")}
            name="size"
            rules={[]}
          >
            <Input className="form-control" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("Color")}
            name="color"
            rules={[]}
          >
            <Input className="form-control" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("Price")}
            name="price"
            rules={[]}
          >
            <InputNumber className="form-control w-100" />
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
            label={L("Sku")}
            name="sku"
            rules={[]}
          >
            <Input className="form-control" />
          </Form.Item>

                    <Form.Item
            label={L("Product")}
            className="mb-3"
          >
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                value={productDisplayValue}
                readOnly
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={openProductLookup}
              >
                <i className="fa fa-search"></i>
              </button>
            </div>
          </Form.Item>

          
        </Form>
      </Modal>
            <ProductLookupTableModal
        visible={productLookupVisible}
        onClose={() => setProductLookupVisible(false)}
        onSelect={onProductSelected}
      />

    </>
  );
};

export default CreateOrEditProductVariantModal;
