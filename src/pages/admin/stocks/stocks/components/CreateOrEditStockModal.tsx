import React, { useEffect, useState } from "react";
import { Modal, Form, App, Input, InputNumber } from "antd";
import { useServiceProxy } from "@/api/service-proxy-factory";
import {
  StockDto,
  CreateOrEditStockDto,
  StocksServiceProxy,
} from "@api/generated/service-proxies";
import L from "@/lib/L";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import StoreLookupTableModal from "./StoreLookupTableModal";
import ProductLookupTableModal from "./ProductLookupTableModal";
import ProductVariantLookupTableModal from "./ProductVariantLookupTableModal";

interface CreateOrEditStockModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  stockId?: number;
}

const CreateOrEditStockModal: React.FC<
  CreateOrEditStockModalProps
> = ({ visible, onClose, onSaved, stockId }) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const stocksService = useServiceProxy(StocksServiceProxy, []);
  
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
    const [storeId, setStoreId] = useState<number | undefined>();
  const [storeDisplayValue, setStoreDisplayValue] = useState("");
  const [storeLookupVisible, setStoreLookupVisible] = useState(false);
  const [productId, setProductId] = useState<number | undefined>();
  const [productDisplayValue, setProductDisplayValue] = useState("");
  const [productLookupVisible, setProductLookupVisible] = useState(false);
  const [productVariantId, setProductVariantId] = useState<number | undefined>();
  const [productVariantDisplayValue, setProductVariantDisplayValue] = useState("");
  const [productVariantLookupVisible, setProductVariantLookupVisible] = useState(false);

  
  

  const isEditMode = stockId !== undefined;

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
  }, [visible, stockId]);

  const loadEntity = async () => {
    setLoading(true);
    try {
      const result = await stocksService.getStockForEdit(stockId!);
      form.setFieldsValue(result.stock);
            if (result.stock.expiryDate) {
        form.setFieldValue("expiryDate", dayjs(result.stock.expiryDate));
      }

            setStoreId(result.stock.storeId);
      setStoreDisplayValue(result.storeName ?? "");
      setProductId(result.stock.productId);
      setProductDisplayValue(result.productName ?? "");
      setProductVariantId(result.stock.productVariantId);
      setProductVariantDisplayValue(result.productVariantDisplayProperty ?? "");

      
      
    } finally {
      setLoading(false);
    }
  };

  const resetLookups = () => {
        setStoreId(undefined);
    setStoreDisplayValue("");
    setProductId(undefined);
    setProductDisplayValue("");
    setProductVariantId(undefined);
    setProductVariantDisplayValue("");

  };

  const save = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      const dto = new CreateOrEditStockDto({
        ...values,
                storeId: storeId,
        productId: productId,
        productVariantId: productVariantId,

        
        
        id: stockId,
      });

      await stocksService.createOrEdit(dto);
      message.success(L("SavedSuccessfully"));
      onSaved();
      onClose();
    } catch (error) {
      // Form validation error
    } finally {
      setSaving(false);
    }
  };

    const openStoreLookup = () => {
    setStoreLookupVisible(true);
  };

  const onStoreSelected = (id: number, displayValue: string) => {
    setStoreId(id);
    setStoreDisplayValue(displayValue);
    setStoreLookupVisible(false);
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


  return (
    <>
      <Modal
        title={isEditMode ? L("EditStock") : L("CreateNewStock")}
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
            label={L("ExpiryDate")}
            name="expiryDate"
            rules={[]}
          >
            <DatePicker showTime className="form-control w-100" />
          </Form.Item>

                    <Form.Item
            label={L("Store")}
            className="mb-3"
          >
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                value={storeDisplayValue}
                readOnly
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={openStoreLookup}
              >
                <i className="fa fa-search"></i>
              </button>
            </div>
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

          
        </Form>
      </Modal>
            <StoreLookupTableModal
        visible={storeLookupVisible}
        onClose={() => setStoreLookupVisible(false)}
        onSelect={onStoreSelected}
      />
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

    </>
  );
};

export default CreateOrEditStockModal;
