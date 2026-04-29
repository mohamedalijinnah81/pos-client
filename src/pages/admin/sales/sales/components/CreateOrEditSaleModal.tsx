import React, { useEffect, useState } from "react";
import { Modal, Form, App, Input, InputNumber } from "antd";
import { useServiceProxy } from "@/api/service-proxy-factory";
import {
  SaleDto,
  CreateOrEditSaleDto,
  SalesServiceProxy,
} from "@api/generated/service-proxies";
import L from "@/lib/L";
import StoreLookupTableModal from "./StoreLookupTableModal";
import CustomerLookupTableModal from "./CustomerLookupTableModal";
import ShiftLookupTableModal from "./ShiftLookupTableModal";

interface CreateOrEditSaleModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  saleId?: number;
}

const CreateOrEditSaleModal: React.FC<
  CreateOrEditSaleModalProps
> = ({ visible, onClose, onSaved, saleId }) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const salesService = useServiceProxy(SalesServiceProxy, []);
  
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
    const [storeId, setStoreId] = useState<number | undefined>();
  const [storeDisplayValue, setStoreDisplayValue] = useState("");
  const [storeLookupVisible, setStoreLookupVisible] = useState(false);
  const [customerId, setCustomerId] = useState<number | undefined>();
  const [customerDisplayValue, setCustomerDisplayValue] = useState("");
  const [customerLookupVisible, setCustomerLookupVisible] = useState(false);
  const [shiftId, setShiftId] = useState<number | undefined>();
  const [shiftDisplayValue, setShiftDisplayValue] = useState("");
  const [shiftLookupVisible, setShiftLookupVisible] = useState(false);

  
  

  const isEditMode = saleId !== undefined;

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
  }, [visible, saleId]);

  const loadEntity = async () => {
    setLoading(true);
    try {
      const result = await salesService.getSaleForEdit(saleId!);
      form.setFieldsValue(result.sale);
      
            setStoreId(result.sale.storeId);
      setStoreDisplayValue(result.storeName ?? "");
      setCustomerId(result.sale.customerId);
      setCustomerDisplayValue(result.customerName ?? "");
      setShiftId(result.sale.shiftId);
      setShiftDisplayValue(result.shiftDisplayProperty ?? "");

      
      
    } finally {
      setLoading(false);
    }
  };

  const resetLookups = () => {
        setStoreId(undefined);
    setStoreDisplayValue("");
    setCustomerId(undefined);
    setCustomerDisplayValue("");
    setShiftId(undefined);
    setShiftDisplayValue("");

  };

  const save = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      const dto = new CreateOrEditSaleDto({
        ...values,
                storeId: storeId,
        customerId: customerId,
        shiftId: shiftId,

        
        
        id: saleId,
      });

      await salesService.createOrEdit(dto);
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
  const openCustomerLookup = () => {
    setCustomerLookupVisible(true);
  };

  const onCustomerSelected = (id: number, displayValue: string) => {
    setCustomerId(id);
    setCustomerDisplayValue(displayValue);
    setCustomerLookupVisible(false);
  };
  const openShiftLookup = () => {
    setShiftLookupVisible(true);
  };

  const onShiftSelected = (id: number, displayValue: string) => {
    setShiftId(id);
    setShiftDisplayValue(displayValue);
    setShiftLookupVisible(false);
  };


  return (
    <>
      <Modal
        title={isEditMode ? L("EditSale") : L("CreateNewSale")}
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
            label={L("ReceiptNo")}
            name="receiptNo"
            rules={[]}
          >
            <Input className="form-control" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("Subtotal")}
            name="subtotal"
            rules={[]}
          >
            <InputNumber className="form-control w-100" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("DiscountAmount")}
            name="discountAmount"
            rules={[]}
          >
            <InputNumber className="form-control w-100" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("TaxAmount")}
            name="taxAmount"
            rules={[]}
          >
            <InputNumber className="form-control w-100" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("Total")}
            name="total"
            rules={[]}
          >
            <InputNumber className="form-control w-100" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("LoyaltyPointsUsed")}
            name="loyaltyPointsUsed"
            rules={[]}
          >
            <InputNumber className="form-control w-100" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("Status")}
            name="status"
            rules={[]}
          >
            <select className="form-select">
                            <option value={0}>{L("Completed")}</option>

              <option value={1}>{L("Refunded")}</option>

              <option value={2}>{L("Void")}</option>


            </select>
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
            label={L("Customer")}
            className="mb-3"
          >
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                value={customerDisplayValue}
                readOnly
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={openCustomerLookup}
              >
                <i className="fa fa-search"></i>
              </button>
            </div>
          </Form.Item>
          <Form.Item
            label={L("Shift")}
            className="mb-3"
          >
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                value={shiftDisplayValue}
                readOnly
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={openShiftLookup}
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
      <CustomerLookupTableModal
        visible={customerLookupVisible}
        onClose={() => setCustomerLookupVisible(false)}
        onSelect={onCustomerSelected}
      />
      <ShiftLookupTableModal
        visible={shiftLookupVisible}
        onClose={() => setShiftLookupVisible(false)}
        onSelect={onShiftSelected}
      />

    </>
  );
};

export default CreateOrEditSaleModal;
