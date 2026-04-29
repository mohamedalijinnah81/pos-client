import React, { useEffect, useState } from "react";
import { Modal, Form, App, Input, InputNumber } from "antd";
import { useServiceProxy } from "@/api/service-proxy-factory";
import {
  PurchaseOrderDto,
  CreateOrEditPurchaseOrderDto,
  PurchaseOrdersServiceProxy,
} from "@api/generated/service-proxies";
import L from "@/lib/L";
import StoreLookupTableModal from "./StoreLookupTableModal";
import SupplierLookupTableModal from "./SupplierLookupTableModal";

interface CreateOrEditPurchaseOrderModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  purchaseOrderId?: number;
}

const CreateOrEditPurchaseOrderModal: React.FC<
  CreateOrEditPurchaseOrderModalProps
> = ({ visible, onClose, onSaved, purchaseOrderId }) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const purchaseOrdersService = useServiceProxy(PurchaseOrdersServiceProxy, []);
  
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
    const [storeId, setStoreId] = useState<number | undefined>();
  const [storeDisplayValue, setStoreDisplayValue] = useState("");
  const [storeLookupVisible, setStoreLookupVisible] = useState(false);
  const [supplierId, setSupplierId] = useState<number | undefined>();
  const [supplierDisplayValue, setSupplierDisplayValue] = useState("");
  const [supplierLookupVisible, setSupplierLookupVisible] = useState(false);

  
  

  const isEditMode = purchaseOrderId !== undefined;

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
  }, [visible, purchaseOrderId]);

  const loadEntity = async () => {
    setLoading(true);
    try {
      const result = await purchaseOrdersService.getPurchaseOrderForEdit(purchaseOrderId!);
      form.setFieldsValue(result.purchaseOrder);
      
            setStoreId(result.purchaseOrder.storeId);
      setStoreDisplayValue(result.storeName ?? "");
      setSupplierId(result.purchaseOrder.supplierId);
      setSupplierDisplayValue(result.supplierName ?? "");

      
      
    } finally {
      setLoading(false);
    }
  };

  const resetLookups = () => {
        setStoreId(undefined);
    setStoreDisplayValue("");
    setSupplierId(undefined);
    setSupplierDisplayValue("");

  };

  const save = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      const dto = new CreateOrEditPurchaseOrderDto({
        ...values,
                storeId: storeId,
        supplierId: supplierId,

        
        
        id: purchaseOrderId,
      });

      await purchaseOrdersService.createOrEdit(dto);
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
  const openSupplierLookup = () => {
    setSupplierLookupVisible(true);
  };

  const onSupplierSelected = (id: number, displayValue: string) => {
    setSupplierId(id);
    setSupplierDisplayValue(displayValue);
    setSupplierLookupVisible(false);
  };


  return (
    <>
      <Modal
        title={isEditMode ? L("EditPurchaseOrder") : L("CreateNewPurchaseOrder")}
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
            label={L("Status")}
            name="status"
            rules={[]}
          >
            <select className="form-select">
                            <option value={0}>{L("Pending")}</option>

              <option value={1}>{L("Received")}</option>

              <option value={2}>{L("Cancelled")}</option>


            </select>
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("TotalAmount")}
            name="totalAmount"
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
            label={L("Supplier")}
            className="mb-3"
          >
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                value={supplierDisplayValue}
                readOnly
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={openSupplierLookup}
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
      <SupplierLookupTableModal
        visible={supplierLookupVisible}
        onClose={() => setSupplierLookupVisible(false)}
        onSelect={onSupplierSelected}
      />

    </>
  );
};

export default CreateOrEditPurchaseOrderModal;
