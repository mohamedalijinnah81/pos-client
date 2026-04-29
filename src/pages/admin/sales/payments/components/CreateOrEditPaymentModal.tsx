import React, { useEffect, useState } from "react";
import { Modal, Form, App, Input, InputNumber } from "antd";
import { useServiceProxy } from "@/api/service-proxy-factory";
import {
  PaymentDto,
  CreateOrEditPaymentDto,
  PaymentsServiceProxy,
} from "@api/generated/service-proxies";
import L from "@/lib/L";
import SaleLookupTableModal from "./SaleLookupTableModal";

interface CreateOrEditPaymentModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  paymentId?: number;
}

const CreateOrEditPaymentModal: React.FC<
  CreateOrEditPaymentModalProps
> = ({ visible, onClose, onSaved, paymentId }) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const paymentsService = useServiceProxy(PaymentsServiceProxy, []);
  
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
    const [saleId, setSaleId] = useState<number | undefined>();
  const [saleDisplayValue, setSaleDisplayValue] = useState("");
  const [saleLookupVisible, setSaleLookupVisible] = useState(false);

  
  

  const isEditMode = paymentId !== undefined;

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
  }, [visible, paymentId]);

  const loadEntity = async () => {
    setLoading(true);
    try {
      const result = await paymentsService.getPaymentForEdit(paymentId!);
      form.setFieldsValue(result.payment);
      
            setSaleId(result.payment.saleId);
      setSaleDisplayValue(result.saleReceiptNo ?? "");

      
      
    } finally {
      setLoading(false);
    }
  };

  const resetLookups = () => {
        setSaleId(undefined);
    setSaleDisplayValue("");

  };

  const save = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      const dto = new CreateOrEditPaymentDto({
        ...values,
                saleId: saleId,

        
        
        id: paymentId,
      });

      await paymentsService.createOrEdit(dto);
      message.success(L("SavedSuccessfully"));
      onSaved();
      onClose();
    } catch (error) {
      // Form validation error
    } finally {
      setSaving(false);
    }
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
        title={isEditMode ? L("EditPayment") : L("CreateNewPayment")}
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
            label={L("Method")}
            name="method"
            rules={[]}
          >
            <select className="form-select">
                            <option value={0}>{L("Cash")}</option>

              <option value={1}>{L("Card")}</option>

              <option value={2}>{L("Upi")}</option>


            </select>
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("Amount")}
            name="amount"
            rules={[]}
          >
            <InputNumber className="form-control w-100" />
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
            <SaleLookupTableModal
        visible={saleLookupVisible}
        onClose={() => setSaleLookupVisible(false)}
        onSelect={onSaleSelected}
      />

    </>
  );
};

export default CreateOrEditPaymentModal;
