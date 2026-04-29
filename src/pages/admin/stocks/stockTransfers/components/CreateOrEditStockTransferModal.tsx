import React, { useEffect, useState } from "react";
import { Modal, Form, App, Input, InputNumber } from "antd";
import { useServiceProxy } from "@/api/service-proxy-factory";
import {
  StockTransferDto,
  CreateOrEditStockTransferDto,
  StockTransfersServiceProxy,
} from "@api/generated/service-proxies";
import L from "@/lib/L";
import StoreLookupTableModal from "./StoreLookupTableModal";
import ProductLookupTableModal from "./ProductLookupTableModal";
import ProductVariantLookupTableModal from "./ProductVariantLookupTableModal";

interface CreateOrEditStockTransferModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  stockTransferId?: number;
}

const CreateOrEditStockTransferModal: React.FC<
  CreateOrEditStockTransferModalProps
> = ({ visible, onClose, onSaved, stockTransferId }) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const stockTransfersService = useServiceProxy(StockTransfersServiceProxy, []);
  
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
    const [storeId, setStoreId] = useState<number | undefined>();
  const [storeDisplayValue, setStoreDisplayValue] = useState("");
  const [storeLookupVisible, setStoreLookupVisible] = useState(false);
  const [store2Id, setStore2Id] = useState<number | undefined>();
  const [store2DisplayValue, setStore2DisplayValue] = useState("");
  const [store2LookupVisible, setStore2LookupVisible] = useState(false);
  const [productId, setProductId] = useState<number | undefined>();
  const [productDisplayValue, setProductDisplayValue] = useState("");
  const [productLookupVisible, setProductLookupVisible] = useState(false);
  const [productVariantId, setProductVariantId] = useState<number | undefined>();
  const [productVariantDisplayValue, setProductVariantDisplayValue] = useState("");
  const [productVariantLookupVisible, setProductVariantLookupVisible] = useState(false);

  
  

  const isEditMode = stockTransferId !== undefined;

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
  }, [visible, stockTransferId]);

  const loadEntity = async () => {
    setLoading(true);
    try {
      const result = await stockTransfersService.getStockTransferForEdit(stockTransferId!);
      form.setFieldsValue(result.stockTransfer);
      
            setStoreId(result.stockTransfer.fromStoreId);
      setStoreDisplayValue(result.storeName ?? "");
      setStore2Id(result.stockTransfer.toStoreId);
      setStore2DisplayValue(result.storeName2 ?? "");
      setProductId(result.stockTransfer.productId);
      setProductDisplayValue(result.productName ?? "");
      setProductVariantId(result.stockTransfer.productVariantId);
      setProductVariantDisplayValue(result.productVariantDisplayProperty ?? "");

      
      
    } finally {
      setLoading(false);
    }
  };

  const resetLookups = () => {
        setStoreId(undefined);
    setStoreDisplayValue("");
    setStore2Id(undefined);
    setStore2DisplayValue("");
    setProductId(undefined);
    setProductDisplayValue("");
    setProductVariantId(undefined);
    setProductVariantDisplayValue("");

  };

  const save = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      const dto = new CreateOrEditStockTransferDto({
        ...values,
                fromStoreId: storeId,
        toStoreId: store2Id,
        productId: productId,
        productVariantId: productVariantId,

        
        
        id: stockTransferId,
      });

      await stockTransfersService.createOrEdit(dto);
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
  const openStore2Lookup = () => {
    setStore2LookupVisible(true);
  };

  const onStore2Selected = (id: number, displayValue: string) => {
    setStore2Id(id);
    setStore2DisplayValue(displayValue);
    setStore2LookupVisible(false);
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
        title={isEditMode ? L("EditStockTransfer") : L("CreateNewStockTransfer")}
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
            label={L("Store2")}
            className="mb-3"
          >
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                value={store2DisplayValue}
                readOnly
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={openStore2Lookup}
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
      <StoreLookupTableModal
        visible={store2LookupVisible}
        onClose={() => setStore2LookupVisible(false)}
        onSelect={onStore2Selected}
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

export default CreateOrEditStockTransferModal;
