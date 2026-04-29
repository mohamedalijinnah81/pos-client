import React, { useCallback, useEffect, useState } from "react";
import { Dropdown, Table, App } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import PageHeader from "@/pages/admin/components/common/PageHeader";
import { downloadTempFile } from "@/lib/file-download-helper";
import {
  TaxRateDto,
  GetTaxRateForViewDto,
  TaxRatesServiceProxy,
  FileDto,
} from "@api/generated/service-proxies";
import { useDataTable } from "@/hooks/useDataTable";
import CreateOrEditTaxRateModal from "./components/CreateOrEditTaxRateModal";
import ViewTaxRateModal from "./components/ViewTaxRateModal";
import { useServiceProxy } from "@/api/service-proxy-factory";
import L from "@/lib/L";
import { useTheme } from "@/hooks/useTheme";

const TaxRatesPage: React.FC = () => {
  const { isGranted } = usePermissions();
  const navigate = useNavigate();
  const taxRatesService = useServiceProxy(TaxRatesServiceProxy, []);
  const { containerClass } = useTheme();
  const { modal } = App.useApp();

  const [filterText, setFilterText] = useState("");
    const [nameFilter, setNameFilter] = useState("");
  const [minRateFilter, setMinRateFilter] = useState<number | undefined>(undefined);
  const [maxRateFilter, setMaxRateFilter] = useState<number | undefined>(undefined);

  
  const [advancedFiltersAreShown, setAdvancedFiltersAreShown] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [editingTaxRateId, setEditingTaxRateId] = useState<number | undefined>();
    const [viewVisible, setViewVisible] = useState(false);
  const [viewingTaxRate, setViewingTaxRate] = useState<GetTaxRateForViewDto | undefined>();
  
  

  const fetchFn = useCallback(
    (skipCount: number, maxResultCount: number, sorting: string) => {
      return taxRatesService.getAll(
        filterText,
        nameFilter, maxRateFilter, minRateFilter, sorting,
        skipCount,
        maxResultCount
      );
    },
    [filterText, nameFilter, minRateFilter, maxRateFilter, taxRatesService],
  );

  const { records, loading, pagination, handleTableChange, fetchData } =
    useDataTable<GetTaxRateForViewDto>(fetchFn);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteTaxRate = (record: GetTaxRateForViewDto) => {
    modal.confirm({
      title: L("AreYouSure"),
      content: L("TaxRateDeleteWarningMessage"),
      onOk: async () => {
        await taxRatesService.delete(record.taxRate.id);
        fetchData();
      },
    });
  };

    const exportToExcel = async () => {
    const columns = await taxRatesService.getTaxRateExcelColumnsToExcel();
    const result = await taxRatesService.getTaxRatesToExcel(
      filterText,
      columns,
      nameFilter, maxRateFilter, minRateFilter, 
    );
    downloadTempFile(result);
  };


  const getMenuItems = (record: GetTaxRateForViewDto) => {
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
        setViewingTaxRate(record);
        setViewVisible(true);
      },
    });


    if (isGranted("Pages.TaxRates.Edit")) {
      items.push({
        key: "edit",
        label: L("Edit")!,
        onClick: () => {
          setEditingTaxRateId(record.taxRate.id);
          setCreateVisible(true);
        },
      });
    }

    

    if (isGranted("Pages.TaxRates.Delete")) {
      items.push({
        key: "delete",
        label: L("Delete")!,
        onClick: () => deleteTaxRate(record),
        danger: true,
      });
    }

    return items;
  };

  const columns: ColumnsType<GetTaxRateForViewDto> = [
    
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
      dataIndex: ["taxRate", "name"],
      key: "name",
      sorter: true,
    },
    {
      title: L("Rate"),
      dataIndex: ["taxRate", "rate"],
      key: "rate",
      sorter: true,
    },

    
    
  ];

  return (
    <>
      <PageHeader
        title={L("TaxRates")}
        description={L("TaxRatesHeaderInfo")}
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
            {isGranted("Pages.TaxRates.Create") && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingTaxRateId(undefined);
                  setCreateVisible(true);
                }}
              >
                <i className="fa fa-plus btn-md-icon"></i>
                <span className="d-none d-md-inline-block">
                  {L("CreateNewTaxRate")}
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
                  <label className="form-label">{L("MinMax")} {L("Rate")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minRateFilter ?? ""}
                      onChange={(e) => setMinRateFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxRateFilter ?? ""}
                      onChange={(e) => setMaxRateFilter(e.target.value ? Number(e.target.value) : undefined)}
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
              rowKey={(record) => record.taxRate.id}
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

      <CreateOrEditTaxRateModal
        visible={createVisible}
        onClose={() => {
          setCreateVisible(false);
          setEditingTaxRateId(undefined);
        }}
        onSaved={() => fetchData()}
        taxRateId={editingTaxRateId}
      />
      
      <ViewTaxRateModal
        visible={viewVisible}
        onClose={() => {
          setViewVisible(false);
          setViewingTaxRate(undefined);
        }}
        data={viewingTaxRate}
      />
    </>
  );
};

export default TaxRatesPage;
