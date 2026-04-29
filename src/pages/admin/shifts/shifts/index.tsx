import React, { useCallback, useEffect, useState } from "react";
import { Dropdown, Table, App } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import PageHeader from "@/pages/admin/components/common/PageHeader";
import { downloadTempFile } from "@/lib/file-download-helper";
import {
  ShiftDto,
  GetShiftForViewDto,
  ShiftsServiceProxy,
  FileDto,
} from "@api/generated/service-proxies";
import { useDataTable } from "@/hooks/useDataTable";
import CreateOrEditShiftModal from "./components/CreateOrEditShiftModal";
import ViewShiftModal from "./components/ViewShiftModal";
import { useServiceProxy } from "@/api/service-proxy-factory";
import L from "@/lib/L";
import { useTheme } from "@/hooks/useTheme";
import { DatePicker } from "antd";
import dayjs from "dayjs";

const ShiftsPage: React.FC = () => {
  const { isGranted } = usePermissions();
  const navigate = useNavigate();
  const shiftsService = useServiceProxy(ShiftsServiceProxy, []);
  const { containerClass } = useTheme();
  const { modal } = App.useApp();

  const [filterText, setFilterText] = useState("");
    const [minOpenedAtFilter, setMinOpenedAtFilter] = useState<dayjs.Dayjs | null>(null);
  const [maxOpenedAtFilter, setMaxOpenedAtFilter] = useState<dayjs.Dayjs | null>(null);
  const [minClosedAtFilter, setMinClosedAtFilter] = useState<dayjs.Dayjs | null>(null);
  const [maxClosedAtFilter, setMaxClosedAtFilter] = useState<dayjs.Dayjs | null>(null);
  const [minOpeningFloatFilter, setMinOpeningFloatFilter] = useState<number | undefined>(undefined);
  const [maxOpeningFloatFilter, setMaxOpeningFloatFilter] = useState<number | undefined>(undefined);
  const [minClosingCashFilter, setMinClosingCashFilter] = useState<number | undefined>(undefined);
  const [maxClosingCashFilter, setMaxClosingCashFilter] = useState<number | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<number>(-1);

    const [storeNameFilter, setStoreNameFilter] = useState("");

  const [advancedFiltersAreShown, setAdvancedFiltersAreShown] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [editingShiftId, setEditingShiftId] = useState<number | undefined>();
    const [viewVisible, setViewVisible] = useState(false);
  const [viewingShift, setViewingShift] = useState<GetShiftForViewDto | undefined>();
  
  

  const fetchFn = useCallback(
    (skipCount: number, maxResultCount: number, sorting: string) => {
      return shiftsService.getAll(
        filterText,
        maxOpenedAtFilter, minOpenedAtFilter, maxClosedAtFilter, minClosedAtFilter, maxOpeningFloatFilter, minOpeningFloatFilter, maxClosingCashFilter, minClosingCashFilter, statusFilter, storeNameFilter, sorting,
        skipCount,
        maxResultCount
      );
    },
    [filterText, minOpenedAtFilter, maxOpenedAtFilter, minClosedAtFilter, maxClosedAtFilter, minOpeningFloatFilter, maxOpeningFloatFilter, minClosingCashFilter, maxClosingCashFilter, statusFilter, storeNameFilter, shiftsService],
  );

  const { records, loading, pagination, handleTableChange, fetchData } =
    useDataTable<GetShiftForViewDto>(fetchFn);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteShift = (record: GetShiftForViewDto) => {
    modal.confirm({
      title: L("AreYouSure"),
      content: L("ShiftDeleteWarningMessage"),
      onOk: async () => {
        await shiftsService.delete(record.shift.id);
        fetchData();
      },
    });
  };

    const exportToExcel = async () => {
    const columns = await shiftsService.getShiftExcelColumnsToExcel();
    const result = await shiftsService.getShiftsToExcel(
      filterText,
      columns,
      maxOpenedAtFilter, minOpenedAtFilter, maxClosedAtFilter, minClosedAtFilter, maxOpeningFloatFilter, minOpeningFloatFilter, maxClosingCashFilter, minClosingCashFilter, statusFilter, storeNameFilter, 
    );
    downloadTempFile(result);
  };


  const getMenuItems = (record: GetShiftForViewDto) => {
    const items: {
      key: string;
      label: string;
      onClick: () => void;
      danger?: boolean;
    }[] = [];

        items.push({
      key: "view",
      label: L("View")!,
      onClick: () => {
        setViewingShift(record);
        setViewVisible(true);
      },
    });


    if (isGranted("Pages.Shifts.Edit")) {
      items.push({
        key: "edit",
        label: L("Edit")!,
        onClick: () => {
          setEditingShiftId(record.shift.id);
          setCreateVisible(true);
        },
      });
    }

    

    if (isGranted("Pages.Shifts.Delete")) {
      items.push({
        key: "delete",
        label: L("Delete")!,
        onClick: () => deleteShift(record),
        danger: true,
      });
    }

    return items;
  };

  const columns: ColumnsType<GetShiftForViewDto> = [
    
    {
      title: L("Actions"),
      key: "actions",
      width: 130,
      render: (_, record) => {
        const items = getMenuItems(record);
        if (items.length === 0) return null;

        return (
          <Dropdown menu={{ items }} trigger={["click"]} placement="bottomLeft">
            <button
              type="button"
              className="btn btn-primary btn-sm dropdown-toggle d-flex align-items-center"
            >
              <i className="fa fa-cog"></i>
              <span className="ms-2">{L("Actions")}</span>
              <span className="caret ms-1"></span>
            </button>
          </Dropdown>
        );
      },
    },
        {
      title: L("OpenedAt"),
      dataIndex: ["shift", "openedAt"],
      key: "openedAt",
      sorter: true,
      render: (value: string | undefined) =>
        value ? dayjs(value).format("L LT") : "-",
    },
    {
      title: L("ClosedAt"),
      dataIndex: ["shift", "closedAt"],
      key: "closedAt",
      sorter: true,
      render: (value: string | undefined) =>
        value ? dayjs(value).format("L LT") : "-",
    },
    {
      title: L("OpeningFloat"),
      dataIndex: ["shift", "openingFloat"],
      key: "openingFloat",
      sorter: true,
    },
    {
      title: L("ClosingCash"),
      dataIndex: ["shift", "closingCash"],
      key: "closingCash",
      sorter: true,
    },
    {
      title: L("Status"),
      dataIndex: ["shift", "status"],
      key: "status",
      sorter: true,
      render: (value: number) => value,
    },

        {
      title: L("Name") + " (" + L("Store") + ")",
      dataIndex: "storeName",
      key: "storeName",
      sorter: true,
    },

    
  ];

  return (
    <>
      <PageHeader
        title={L("Shifts")}
        description={L("ShiftsHeaderInfo")}
        actions={
          <div className="d-flex gap-2">
            <button
                  type="button"
                  className="btn btn-outline btn-outline-success btn-active-light-success"
                  onClick={() => exportToExcel()}
                >
                  <i className="far fa-file-excel btn-md-icon"></i>
                  <span className="d-none d-md-inline-block ms-2">
                    {L("ExportToExcel")}
                  </span>
                </button>
            {isGranted("Pages.Shifts.Create") && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingShiftId(undefined);
                  setCreateVisible(true);
                }}
              >
                <i className="fa fa-plus btn-md-icon"></i>
                <span className="d-none d-md-inline-block">
                  {L("CreateNewShift")}
                </span>
              </button>
            )}
          </div>
        }
      />

      <div className={containerClass}>
        <div className="card">
          <div className="card-body">
            <div className="row align-items-center mb-4">
              <div className="col-xl-12">
                <div className="input-group">
                  <input
                    type="text"
                    className="form-control"
                    placeholder={L("SearchWithThreeDot")}
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                  <button
                    className="btn btn-primary"
                    type="button"
                    onClick={() => fetchData()}
                  >
                    <i className="flaticon-search-1"></i>
                  </button>
                </div>
              </div>
            </div>

            {advancedFiltersAreShown && (
              <div className="row mb-4">
                                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("OpenedAtRange")}</label>
                  <div className="input-group">
                    <DatePicker
                      showTime
                      className="form-control"
                      value={minOpenedAtFilter}
                      onChange={(date) => setMinOpenedAtFilter(date)}
                      placeholder={L("MinValue")}
                    />
                    <DatePicker
                      showTime
                      className="form-control"
                      value={maxOpenedAtFilter}
                      onChange={(date) => setMaxOpenedAtFilter(date)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("ClosedAtRange")}</label>
                  <div className="input-group">
                    <DatePicker
                      showTime
                      className="form-control"
                      value={minClosedAtFilter}
                      onChange={(date) => setMinClosedAtFilter(date)}
                      placeholder={L("MinValue")}
                    />
                    <DatePicker
                      showTime
                      className="form-control"
                      value={maxClosedAtFilter}
                      onChange={(date) => setMaxClosedAtFilter(date)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("MinMax")} {L("OpeningFloat")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minOpeningFloatFilter ?? ""}
                      onChange={(e) => setMinOpeningFloatFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxOpeningFloatFilter ?? ""}
                      onChange={(e) => setMaxOpeningFloatFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("MinMax")} {L("ClosingCash")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minClosingCashFilter ?? ""}
                      onChange={(e) => setMinClosingCashFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxClosingCashFilter ?? ""}
                      onChange={(e) => setMaxClosingCashFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("Status")}</label>
                  <select
                    className="form-select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(Number(e.target.value))}
                  >
                    <option value={-1}>{L("All")}</option>
                                        <option value={0}>{L("Open")}</option>

                    <option value={1}>{L("Closed")}</option>


                  </select>
                </div>

                                <div className="col-md-3 mb-3">
                  <label className="form-label">
                    ({L("Store")}) {L("Name")}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={storeNameFilter}
                    onChange={(e) => setStoreNameFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>

              </div>
            )}

            {advancedFiltersAreShown && (
              <div className="row mb-4">
                <div className="col-sm-12 text-end">
                  <button
                    className="btn btn-primary"
                    onClick={() => fetchData()}
                    type="button"
                  >
                    <i className="fa fa-sync btn-md-icon"></i>
                    <span className="d-none d-md-inline-block ms-2">
                      {L("Refresh")}
                    </span>
                  </button>
                </div>
              </div>
            )}

            <div className="row mb-4">
              <div className="col-sm-12">
                <span
                  className="clickable-item text-muted"
                  style={{ cursor: "pointer" }}
                  onClick={() => setAdvancedFiltersAreShown(!advancedFiltersAreShown)}
                >
                  <i className={`fa ${advancedFiltersAreShown ? "fa-angle-up" : "fa-angle-down"}`}></i>{" "}
                  {advancedFiltersAreShown ? L("HideAdvancedFilters") : L("ShowAdvancedFilters")}
                </span>
              </div>
            </div>

            <Table
              columns={columns}
              dataSource={records}
              rowKey={(record) => record.shift.id}
              loading={loading}
              pagination={pagination}
              onChange={(p, _, s) =>
                handleTableChange(p, Array.isArray(s) ? s[0] : s)
              }
              scroll={{ x: "max-content" }}
              expandable={{
                
                expandedRowRender: (record) => (
                  <>
                    
                  </>
                ),
                rowExpandable: () => false,
              }}
            />
          </div>
        </div>
      </div>

      <CreateOrEditShiftModal
        visible={createVisible}
        onClose={() => {
          setCreateVisible(false);
          setEditingShiftId(undefined);
        }}
        onSaved={() => fetchData()}
        shiftId={editingShiftId}
      />
      
      <ViewShiftModal
        visible={viewVisible}
        onClose={() => {
          setViewVisible(false);
          setViewingShift(undefined);
        }}
        data={viewingShift}
      />
    </>
  );
};

export default ShiftsPage;
