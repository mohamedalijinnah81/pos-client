import React, { useCallback, useEffect, useState } from "react";
import { Dropdown, Table, App } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import PageHeader from "@/pages/admin/components/common/PageHeader";
import { downloadTempFile } from "@/lib/file-download-helper";
import {
  SupplierDto,
  GetSupplierForViewDto,
  SuppliersServiceProxy,
  FileDto,
} from "@api/generated/service-proxies";
import { useDataTable } from "@/hooks/useDataTable";
import CreateOrEditSupplierModal from "./components/CreateOrEditSupplierModal";
import ViewSupplierModal from "./components/ViewSupplierModal";
import { useServiceProxy } from "@/api/service-proxy-factory";
import L from "@/lib/L";
import { useTheme } from "@/hooks/useTheme";

const SuppliersPage: React.FC = () => {
  const { isGranted } = usePermissions();
  const navigate = useNavigate();
  const suppliersService = useServiceProxy(SuppliersServiceProxy, []);
  const { containerClass } = useTheme();
  const { modal } = App.useApp();

  const [filterText, setFilterText] = useState("");
    const [nameFilter, setNameFilter] = useState("");
  const [emailFilter, setEmailFilter] = useState("");
  const [phoneFilter, setPhoneFilter] = useState("");

  
  const [advancedFiltersAreShown, setAdvancedFiltersAreShown] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [editingSupplierId, setEditingSupplierId] = useState<number | undefined>();
    const [viewVisible, setViewVisible] = useState(false);
  const [viewingSupplier, setViewingSupplier] = useState<GetSupplierForViewDto | undefined>();
  
  

  const fetchFn = useCallback(
    (skipCount: number, maxResultCount: number, sorting: string) => {
      return suppliersService.getAll(
        filterText,
        nameFilter, emailFilter, phoneFilter, sorting,
        skipCount,
        maxResultCount
      );
    },
    [filterText, nameFilter, emailFilter, phoneFilter, suppliersService],
  );

  const { records, loading, pagination, handleTableChange, fetchData } =
    useDataTable<GetSupplierForViewDto>(fetchFn);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteSupplier = (record: GetSupplierForViewDto) => {
    modal.confirm({
      title: L("AreYouSure"),
      content: L("SupplierDeleteWarningMessage"),
      onOk: async () => {
        await suppliersService.delete(record.supplier.id);
        fetchData();
      },
    });
  };

    const exportToExcel = async () => {
    const columns = await suppliersService.getSupplierExcelColumnsToExcel();
    const result = await suppliersService.getSuppliersToExcel(
      filterText,
      columns,
      nameFilter, emailFilter, phoneFilter, 
    );
    downloadTempFile(result);
  };


  const getMenuItems = (record: GetSupplierForViewDto) => {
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
        setViewingSupplier(record);
        setViewVisible(true);
      },
    });


    if (isGranted("Pages.Suppliers.Edit")) {
      items.push({
        key: "edit",
        label: L("Edit")!,
        onClick: () => {
          setEditingSupplierId(record.supplier.id);
          setCreateVisible(true);
        },
      });
    }

    

    if (isGranted("Pages.Suppliers.Delete")) {
      items.push({
        key: "delete",
        label: L("Delete")!,
        onClick: () => deleteSupplier(record),
        danger: true,
      });
    }

    return items;
  };

  const columns: ColumnsType<GetSupplierForViewDto> = [
    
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
      dataIndex: ["supplier", "name"],
      key: "name",
      sorter: true,
    },
    {
      title: L("Email"),
      dataIndex: ["supplier", "email"],
      key: "email",
      sorter: true,
    },
    {
      title: L("Phone"),
      dataIndex: ["supplier", "phone"],
      key: "phone",
      sorter: true,
    },

    
    
  ];

  return (
    <>
      <PageHeader
        title={L("Suppliers")}
        description={L("SuppliersHeaderInfo")}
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
            {isGranted("Pages.Suppliers.Create") && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingSupplierId(undefined);
                  setCreateVisible(true);
                }}
              >
                <i className="fa fa-plus btn-md-icon"></i>
                <span className="d-none d-md-inline-block">
                  {L("CreateNewSupplier")}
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
                  <label className="form-label">{L("Email")}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={emailFilter}
                    onChange={(e) => setEmailFilter(e.target.value)}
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
              rowKey={(record) => record.supplier.id}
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

      <CreateOrEditSupplierModal
        visible={createVisible}
        onClose={() => {
          setCreateVisible(false);
          setEditingSupplierId(undefined);
        }}
        onSaved={() => fetchData()}
        supplierId={editingSupplierId}
      />
      
      <ViewSupplierModal
        visible={viewVisible}
        onClose={() => {
          setViewVisible(false);
          setViewingSupplier(undefined);
        }}
        data={viewingSupplier}
      />
    </>
  );
};

export default SuppliersPage;
