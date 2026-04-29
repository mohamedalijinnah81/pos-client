import React, { useEffect, useState } from "react";
import { Modal, Form, App, Input, InputNumber } from "antd";
import { useServiceProxy } from "@/api/service-proxy-factory";
import {
  SaleItemDto,
  CreateOrEditSaleItemDto,
  SaleItemsServiceProxy,
} from "@api/generated/service-proxies";
import L from "@/lib/L";
import ProductLookupTableModal from "./ProductLookupTableModal";
import ProductVariantLookupTableModal from "./ProductVariantLookupTableModal";
import SaleLookupTableModal from "./SaleLookupTableModal";

interface CreateOrEditSaleItemModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  saleItemId?: number;
}

const CreateOrEditSaleItemModal: React.FC<
  CreateOrEditSaleItemModalProps
> = ({ visible, onClose, onSaved, saleItemId }) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const saleItemsService = useServiceProxy(SaleItemsServiceProxy, []);
  
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
    const [productId, setProductId] = useState<number | undefined>();
  const [productDisplayValue, setProductDisplayValue] = useState("");
  const [productLookupVisible, setProductLookupVisible] = useState(false);
  const [productVariantId, setProductVariantId] = useState<number | undefined>();
  const [productVariantDisplayValue, setProductVariantDisplayValue] = useState("");
  const [productVariantLookupVisible, setProductVariantLookupVisible] = useState(false);
  const [saleId, setSaleId] = useState<number | undefined>();
  const [saleDisplayValue, setSaleDisplayValue] = useState("");
  const [saleLookupVisible, setSaleLookupVisible] = useState(false);

  
  

  const isEditMode = saleItemId !== undefined;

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
  }, [visible, saleItemId]);

  const loadEntity = async () => {
    setLoading(true);
    try {
      const result = await saleItemsService.getSaleItemForEdit(saleItemId!);
      form.setFieldsValue(result.saleItem);
      
            setProductId(result.saleItem.productId);
      setProductDisplayValue(result.productName ?? "");
      setProductVariantId(result.saleItem.productVariantId);
      setProductVariantDisplayValue(result.productVariantDisplayProperty ?? "");
      setSaleId(result.saleItem.saleId);
      setSaleDisplayValue(result.saleReceiptNo ?? "");

      
      
    } finally {
      setLoading(false);
    }
  };

  const resetLookups = () => {
        setProductId(undefined);
    setProductDisplayValue("");
    setProductVariantId(undefined);
    setProductVariantDisplayValue("");
    setSaleId(undefined);
    setSaleDisplayValue("");

  };

  const save = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      const dto = new CreateOrEditSaleItemDto({
        ...values,
                productId: productId,
        productVariantId: productVariantId,
        saleId: saleId,

        
        
        id: saleItemId,
      });

      await saleItemsService.createOrEdit(dto);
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
  const openProductVariantLookup = () => {
    setProductVariantLookupVisible(true);
  };

  const onProductVariantSelected = (id: number, displayValue: string) => {
    setProductVariantId(id);
    setProductVariantDisplayValue(displayValue);
    setProductVariantLookupVisible(false);
  };
  const openSaleLookup = () => {
    setSaleLookupVisible(true);
  };

  const onSaleSelected = (id: number, displayValue: string) => {
    setSaleId(id);
    setSaleDisplayValue(displayValue);
    setSaleLookupVisible(false);
  };


  return (
    <>
      <Modal
        title={isEditMode ? L("EditSaleItem") : L("CreateNewSaleItem")}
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
            label={L("Qty")}
            name="qty"
            rules={[]}
          >
            <InputNumber className="form-control w-100" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("UnitPrice")}
            name="unitPrice"
            rules={[]}
          >
            <InputNumber className="form-control w-100" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("LineTotal")}
            name="lineTotal"
            rules={[]}
          >
            <InputNumber className="form-control w-100" />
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
          <Form.Item
            label={L("ProductVariant")}
            className="mb-3"
          >
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                value={productVariantDisplayValue}
                readOnly
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={openProductVariantLookup}
              >
                <i className="fa fa-search"></i>
              </button>
            </div>
          </Form.Item>
          <Form.Item
            label={L("Sale")}
            className="mb-3"
          >
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                value={saleDisplayValue}
                readOnly
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={openSaleLookup}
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
      <ProductVariantLookupTableModal
        visible={productVariantLookupVisible}
        onClose={() => setProductVariantLookupVisible(false)}
        onSelect={onProductVariantSelected}
      />
      <SaleLookupTableModal
        visible={saleLookupVisible}
        onClose={() => setSaleLookupVisible(false)}
        onSelect={onSaleSelected}
      />

    </>
  );
};

export default CreateOrEditSaleItemModal;
