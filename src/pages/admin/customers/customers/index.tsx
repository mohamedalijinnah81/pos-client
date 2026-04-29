import React, { useCallback, useEffect, useState } from "react";
import { Dropdown, Table, App } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import PageHeader from "@/pages/admin/components/common/PageHeader";
import { downloadTempFile } from "@/lib/file-download-helper";
import {
  CustomerDto,
  GetCustomerForViewDto,
  CustomersServiceProxy,
  FileDto,
} from "@api/generated/service-proxies";
import { useDataTable } from "@/hooks/useDataTable";
import CreateOrEditCustomerModal from "./components/CreateOrEditCustomerModal";
import ViewCustomerModal from "./components/ViewCustomerModal";
import { useServiceProxy } from "@/api/service-proxy-factory";
import L from "@/lib/L";
import { useTheme } from "@/hooks/useTheme";

const CustomersPage: React.FC = () => {
  const { isGranted } = usePermissions();
  const navigate = useNavigate();
  const customersService = useServiceProxy(CustomersServiceProxy, []);
  const { containerClass } = useTheme();
  const { modal } = App.useApp();

  const [filterText, setFilterText] = useState("");
    const [nameFilter, setNameFilter] = useState("");
  const [phoneFilter, setPhoneFilter] = useState("");
  const [minLoyaltyPointsFilter, setMinLoyaltyPointsFilter] = useState<number | undefined>(undefined);
  const [maxLoyaltyPointsFilter, setMaxLoyaltyPointsFilter] = useState<number | undefined>(undefined);

  
  const [advancedFiltersAreShown, setAdvancedFiltersAreShown] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [editingCustomerId, setEditingCustomerId] = useState<number | undefined>();
    const [viewVisible, setViewVisible] = useState(false);
  const [viewingCustomer, setViewingCustomer] = useState<GetCustomerForViewDto | undefined>();
  
  

  const fetchFn = useCallback(
    (skipCount: number, maxResultCount: number, sorting: string) => {
      return customersService.getAll(
        filterText,
        nameFilter, phoneFilter, maxLoyaltyPointsFilter, minLoyaltyPointsFilter, sorting,
        skipCount,
        maxResultCount
      );
    },
    [filterText, nameFilter, phoneFilter, minLoyaltyPointsFilter, maxLoyaltyPointsFilter, customersService],
  );

  const { records, loading, pagination, handleTableChange, fetchData } =
    useDataTable<GetCustomerForViewDto>(fetchFn);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteCustomer = (record: GetCustomerForViewDto) => {
    modal.confirm({
      title: L("AreYouSure"),
      content: L("CustomerDeleteWarningMessage"),
      onOk: async () => {
        await customersService.delete(record.customer.id);
        fetchData();
      },
    });
  };

    const exportToExcel = async () => {
    const columns = await customersService.getCustomerExcelColumnsToExcel();
    const result = await customersService.getCustomersToExcel(
      filterText,
      columns,
      nameFilter, phoneFilter, maxLoyaltyPointsFilter, minLoyaltyPointsFilter, 
    );
    downloadTempFile(result);
  };


  const getMenuItems = (record: GetCustomerForViewDto) => {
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
        setViewingCustomer(record);
        setViewVisible(true);
      },
    });


    if (isGranted("Pages.Customers.Edit")) {
      items.push({
        key: "edit",
        label: L("Edit")!,
        onClick: () => {
          setEditingCustomerId(record.customer.id);
          setCreateVisible(true);
        },
      });
    }

    

    if (isGranted("Pages.Customers.Delete")) {
      items.push({
        key: "delete",
        label: L("Delete")!,
        onClick: () => deleteCustomer(record),
        danger: true,
      });
    }

    return items;
  };

  const columns: ColumnsType<GetCustomerForViewDto> = [
    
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
      dataIndex: ["customer", "name"],
      key: "name",
      sorter: true,
    },
    {
      title: L("Phone"),
      dataIndex: ["customer", "phone"],
      key: "phone",
      sorter: true,
    },
    {
      title: L("LoyaltyPoints"),
      dataIndex: ["customer", "loyaltyPoints"],
      key: "loyaltyPoints",
      sorter: true,
    },

    
    
  ];

  return (
    <>
      <PageHeader
        title={L("Customers")}
        description={L("CustomersHeaderInfo")}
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
            {isGranted("Pages.Customers.Create") && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingCustomerId(undefined);
                  setCreateVisible(true);
                }}
              >
                <i className="fa fa-plus btn-md-icon"></i>
                <span className="d-none d-md-inline-block">
                  {L("CreateNewCustomer")}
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
                  <label className="form-label">{L("MinMax")} {L("LoyaltyPoints")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minLoyaltyPointsFilter ?? ""}
                      onChange={(e) => setMinLoyaltyPointsFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxLoyaltyPointsFilter ?? ""}
                      onChange={(e) => setMaxLoyaltyPointsFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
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
              rowKey={(record) => record.customer.id}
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

      <CreateOrEditCustomerModal
        visible={createVisible}
        onClose={() => {
          setCreateVisible(false);
          setEditingCustomerId(undefined);
        }}
        onSaved={() => fetchData()}
        customerId={editingCustomerId}
      />
      
      <ViewCustomerModal
        visible={viewVisible}
        onClose={() => {
          setViewVisible(false);
          setViewingCustomer(undefined);
        }}
        data={viewingCustomer}
      />
    </>
  );
};

export default CustomersPage;
