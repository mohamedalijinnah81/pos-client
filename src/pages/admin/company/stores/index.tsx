import React, { useCallback, useEffect, useState } from "react";
import { Dropdown, Table, App } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import PageHeader from "@/pages/admin/components/common/PageHeader";
import { downloadTempFile } from "@/lib/file-download-helper";
import {
  StoreDto,
  GetStoreForViewDto,
  StoresServiceProxy,
  FileDto,
} from "@api/generated/service-proxies";
import { useDataTable } from "@/hooks/useDataTable";
import CreateOrEditStoreModal from "./components/CreateOrEditStoreModal";
import ViewStoreModal from "./components/ViewStoreModal";
import { useServiceProxy } from "@/api/service-proxy-factory";
import L from "@/lib/L";
import { useTheme } from "@/hooks/useTheme";

const StoresPage: React.FC = () => {
  const { isGranted } = usePermissions();
  const navigate = useNavigate();
  const storesService = useServiceProxy(StoresServiceProxy, []);
  const { containerClass } = useTheme();
  const { modal } = App.useApp();

  const [filterText, setFilterText] = useState("");
    const [nameFilter, setNameFilter] = useState("");
  const [addressFilter, setAddressFilter] = useState("");
  const [phoneFilter, setPhoneFilter] = useState("");
  const [isActiveFilter, setIsActiveFilter] = useState<number>(-1);

  
  const [advancedFiltersAreShown, setAdvancedFiltersAreShown] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [editingStoreId, setEditingStoreId] = useState<number | undefined>();
    const [viewVisible, setViewVisible] = useState(false);
  const [viewingStore, setViewingStore] = useState<GetStoreForViewDto | undefined>();
  
  

  const fetchFn = useCallback(
    (skipCount: number, maxResultCount: number, sorting: string) => {
      return storesService.getAll(
        filterText,
        nameFilter, addressFilter, phoneFilter, isActiveFilter, sorting,
        skipCount,
        maxResultCount
      );
    },
    [filterText, nameFilter, addressFilter, phoneFilter, isActiveFilter, storesService],
  );

  const { records, loading, pagination, handleTableChange, fetchData } =
    useDataTable<GetStoreForViewDto>(fetchFn);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteStore = (record: GetStoreForViewDto) => {
    modal.confirm({
      title: L("AreYouSure"),
      content: L("StoreDeleteWarningMessage"),
      onOk: async () => {
        await storesService.delete(record.store.id);
        fetchData();
      },
    });
  };

    const exportToExcel = async () => {
    const columns = await storesService.getStoreExcelColumnsToExcel();
    const result = await storesService.getStoresToExcel(
      filterText,
      columns,
      nameFilter, addressFilter, phoneFilter, isActiveFilter, 
    );
    downloadTempFile(result);
  };


  const getMenuItems = (record: GetStoreForViewDto) => {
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
        setViewingStore(record);
        setViewVisible(true);
      },
    });


    if (isGranted("Pages.Stores.Edit")) {
      items.push({
        key: "edit",
        label: L("Edit")!,
        onClick: () => {
          setEditingStoreId(record.store.id);
          setCreateVisible(true);
        },
      });
    }

    

    if (isGranted("Pages.Stores.Delete")) {
      items.push({
        key: "delete",
        label: L("Delete")!,
        onClick: () => deleteStore(record),
        danger: true,
      });
    }

    return items;
  };

  const columns: ColumnsType<GetStoreForViewDto> = [
    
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
      title: L("Name"),
      dataIndex: ["store", "name"],
      key: "name",
      sorter: true,
    },
    {
      title: L("Address"),
      dataIndex: ["store", "address"],
      key: "address",
      sorter: true,
    },
    {
      title: L("Phone"),
      dataIndex: ["store", "phone"],
      key: "phone",
      sorter: true,
    },
    {
      title: L("IsActive"),
      dataIndex: ["store", "isActive"],
      key: "isActive",
      sorter: true,
      render: (value: boolean) =>
        value ? (
          <i className="fa fa-check-circle text-success" />
        ) : (
          <i className="fa fa-times-circle text-muted" />
        ),
    },

    
    
  ];

  return (
    <>
      <PageHeader
        title={L("Stores")}
        description={L("StoresHeaderInfo")}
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
            {isGranted("Pages.Stores.Create") && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingStoreId(undefined);
                  setCreateVisible(true);
                }}
              >
                <i className="fa fa-plus btn-md-icon"></i>
                <span className="d-none d-md-inline-block">
                  {L("CreateNewStore")}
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
                  <label className="form-label">{L("Name")}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={nameFilter}
                    onChange={(e) => setNameFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("Address")}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={addressFilter}
                    onChange={(e) => setAddressFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("Phone")}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={phoneFilter}
                    onChange={(e) => setPhoneFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("IsActive")}</label>
                  <select
                    className="form-select"
                    value={isActiveFilter}
                    onChange={(e) => setIsActiveFilter(Number(e.target.value))}
                  >
                    <option value={-1}>{L("All")}</option>
                    <option value={0}>{L("False")}</option>
                    <option value={1}>{L("True")}</option>
                  </select>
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
              rowKey={(record) => record.store.id}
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

      <CreateOrEditStoreModal
        visible={createVisible}
        onClose={() => {
          setCreateVisible(false);
          setEditingStoreId(undefined);
        }}
        onSaved={() => fetchData()}
        storeId={editingStoreId}
      />
      
      <ViewStoreModal
        visible={viewVisible}
        onClose={() => {
          setViewVisible(false);
          setViewingStore(undefined);
        }}
        data={viewingStore}
      />
    </>
  );
};

export default StoresPage;
