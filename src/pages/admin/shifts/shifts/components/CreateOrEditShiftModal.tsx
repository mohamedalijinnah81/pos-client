import React, { useEffect, useState } from "react";
import { Modal, Form, App, Input, InputNumber } from "antd";
import { useServiceProxy } from "@/api/service-proxy-factory";
import {
  ShiftDto,
  CreateOrEditShiftDto,
  ShiftsServiceProxy,
} from "@api/generated/service-proxies";
import L from "@/lib/L";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import StoreLookupTableModal from "./StoreLookupTableModal";

interface CreateOrEditShiftModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  shiftId?: number;
}

const CreateOrEditShiftModal: React.FC<
  CreateOrEditShiftModalProps
> = ({ visible, onClose, onSaved, shiftId }) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const shiftsService = useServiceProxy(ShiftsServiceProxy, []);
  
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
    const [storeId, setStoreId] = useState<number | undefined>();
  const [storeDisplayValue, setStoreDisplayValue] = useState("");
  const [storeLookupVisible, setStoreLookupVisible] = useState(false);

  
  

  const isEditMode = shiftId !== undefined;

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
  }, [visible, shiftId]);

  const loadEntity = async () => {
    setLoading(true);
    try {
      const result = await shiftsService.getShiftForEdit(shiftId!);
      form.setFieldsValue(result.shift);
            if (result.shift.openedAt) {
        form.setFieldValue("openedAt", dayjs(result.shift.openedAt));
      }
      if (result.shift.closedAt) {
        form.setFieldValue("closedAt", dayjs(result.shift.closedAt));
      }

            setStoreId(result.shift.storeId);
      setStoreDisplayValue(result.storeName ?? "");

      
      
    } finally {
      setLoading(false);
    }
  };

  const resetLookups = () => {
        setStoreId(undefined);
    setStoreDisplayValue("");

  };

  const save = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      const dto = new CreateOrEditShiftDto({
        ...values,
                storeId: storeId,

        
        
        id: shiftId,
      });

      await shiftsService.createOrEdit(dto);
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


  return (
    <>
      <Modal
        title={isEditMode ? L("EditShift") : L("CreateNewShift")}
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
            label={L("OpenedAt")}
            name="openedAt"
            rules={[]}
          >
            <DatePicker showTime className="form-control w-100" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("ClosedAt")}
            name="closedAt"
            rules={[]}
          >
            <DatePicker showTime className="form-control w-100" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("OpeningFloat")}
            name="openingFloat"
            rules={[]}
          >
            <InputNumber className="form-control w-100" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("ClosingCash")}
            name="closingCash"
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
                            <option value={0}>{L("Open")}</option>

              <option value={1}>{L("Closed")}</option>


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

          
        </Form>
      </Modal>
            <StoreLookupTableModal
        visible={storeLookupVisible}
        onClose={() => setStoreLookupVisible(false)}
        onSelect={onStoreSelected}
      />

    </>
  );
};

export default CreateOrEditShiftModal;
