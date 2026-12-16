import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { MultiSelect } from 'primeng/multiselect';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-saldos-vista',
    templateUrl: 'saldosVista.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class SaldosVistaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    @ViewChild('fsucursal') fsucursalMultiSelect: MultiSelect;
    @ViewChild('fagencia') fagenciaMultiSelect: MultiSelect;
    @ViewChild('fproductos') fproductosMultiSelect: MultiSelect;
    @ViewChild('ftiposproductos') ftiposproductosMultiSelect: MultiSelect;
    @ViewChild('festados') festadosMultiSelect: MultiSelect;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastodos = [];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public lproductos: SelectItem[] = [{ label: '...', value: null }];

    public ltiposproductotodos = [];

    public ltiposproducto: SelectItem[] = [{ label: '...', value: null }];

    public lestados: SelectItem[] = [{ label: '...', value: null }];



    public csucursalseleccionados = null;

    public cagenciaseleccionados = null;

    public cproductoseleccionados = null;

    public ctipoproductoseleccionados = null;

    public cestadosseleccionados = null;



    public todossucursales = true;

    public todosagencias = true;

    public todosproductos = true;

    public todostiposproductos = true;

    public todosestados = true;


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'SALDOSVISTA', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    descargarReporte(): void {
        this.jasper.nombreReporteJasper = '5/saldos_vista.jasper'; // estcuenta
        this.jasper.nombreArchivo = 'REPORTE_SALDOS_VISTA';

        // Agregar parametros
        this.jasper.parametros['csucursalproducto'] = this.csucursalseleccionados.map(item => item.value);
        this.jasper.parametros['cagenciaproducto'] = this.cagenciaseleccionados.map(item => item.value);
        this.jasper.parametros['cproducto'] = this.cproductoseleccionados;
        this.jasper.parametros['ctipoproducto'] = this.ctipoproductoseleccionados;
        this.jasper.parametros['cestado'] = this.cestadosseleccionados;

        if (this.todossucursales || (this.csucursalseleccionados.length === this.lsucursales.length && this.lsucursales.length !== 1)) {
            this.jasper.parametros['csucursalproducto'] = null;
            this.jasper.parametros['nsucursalproducto'] = 'TODOS';
        } else if (this.csucursalseleccionados.length === 1) {
            this.jasper.parametros['nsucursalproducto'] = this.lsucursales.find(item => item.value === this.csucursalseleccionados[0].value).label;
        } else {
            this.jasper.parametros['nsucursalproducto'] = 'VARIOS';
        }

        if (this.todosagencias || !this.estaVacio(this.cagenciaseleccionados) && this.cagenciaseleccionados.length === this.lagencias.length) {
            this.jasper.parametros['cagenciaproducto'] = null;
            this.jasper.parametros['nagenciaproducto'] = 'TODOS';
        } else if (!this.estaVacio(this.cagenciaseleccionados) && this.cagenciaseleccionados.length === 1) {
            this.jasper.parametros['nagenciaproducto'] = this.lagencias.find(item => item.value === this.cagenciaseleccionados[0].value).label;
        } else {
            this.jasper.parametros['nagenciaproducto'] = 'VARIOS';
        }

        if (this.todosproductos || (this.cproductoseleccionados.length === this.lproductos.length && this.lproductos.length !== 1)) {
            this.jasper.parametros['cproducto'] = null;
            this.jasper.parametros['nproducto'] = 'TODOS';
        } else if (this.cproductoseleccionados.length === 1) {
            this.jasper.parametros['nproducto'] = this.lproductos.find(item => item.value === this.cproductoseleccionados[0]).label;
        } else {
            this.jasper.parametros['nproducto'] = 'VARIOS';
        }

        if (this.todostiposproductos || !this.estaVacio(this.ctipoproductoseleccionados) && this.ctipoproductoseleccionados.length === this.ltiposproducto.length) {
            this.jasper.parametros['ctipoproducto'] = null;
            this.jasper.parametros['ntipoproducto'] = 'TODOS';
        } else if (!this.estaVacio(this.ctipoproductoseleccionados) && this.ctipoproductoseleccionados.length === 1) {
            this.jasper.parametros['ntipoproducto'] = this.ltiposproducto.find(item => item.value === this.ctipoproductoseleccionados[0]).label;
        } else {
            this.jasper.parametros['ntipoproducto'] = 'VARIOS';
        }

        if (this.todosestados || (this.cestadosseleccionados.length === this.lestados.length && this.lestados.length !== 1)) {
            this.jasper.parametros['cestado'] = null;
            this.jasper.parametros['nestado'] = 'TODOS';
        } else if (this.cestadosseleccionados.length === 1) {
            this.jasper.parametros['nestado'] = this.lestados.find(item => item.value === this.cestadosseleccionados[0]).label;
        } else {
            this.jasper.parametros['nestado'] = 'VARIOS';
        }

        this.jasper.generaReporteCore();
    }

    public todosSucursal() {
        if (this.fsucursalMultiSelect.allSelected()) {
            this.todossucursales = true;
            this.todosagencias = true;
            this.cagenciaseleccionados = null;
        } else {
            this.todossucursales = false;
            this.todosagencias = false;
            this.csucursalseleccionados = null;
        }
    }

    public seleccionaSucursal() {
        this.todosSucursal();
        if (!this.estaVacio(this.fsucursalMultiSelect.value)) {
            this.csucursalseleccionados = [...this.fsucursalMultiSelect.value];
        } else {
            this.cagenciaseleccionados = null;
        }
        this.llenaAgencias(this.fsucursalMultiSelect.value[0], "");
    }

    public seleccionaAgencia(event) {

        const agencialesTotales = this.lagencias.length;
        const agenciasSeleccionadasTotales = event.value.length;
        if (agencialesTotales === 1) {
            //Significa que solo hay un registro en la lista de agencias, la cual es el '...'
            this.todosagencias = false;
        } else {
            this.todosagencias = agencialesTotales === agenciasSeleccionadasTotales;
        }

    }

    public todosProducto() {
        if (this.fproductosMultiSelect.allSelected()) {
            this.cproductoseleccionados = [...this.fproductosMultiSelect.value];
            this.todostiposproductos = true;
            this.ctipoproductoseleccionados = null;
            this.todosproductos = true;
        } else {
            this.todostiposproductos = false;
            this.cproductoseleccionados = [];
            this.ltiposproducto = [];
            this.todosproductos = false;
        }
    }

    public seleccionaProducto() {
        this.todosProducto();
        if (!this.estaVacio(this.fproductosMultiSelect.value)) {
            this.cproductoseleccionados.push(this.fproductosMultiSelect.value[this.fproductosMultiSelect.value.length - 1]);
        } else {
            this.todostiposproductos = false;
            this.ctipoproductoseleccionados = null;
        }
        this.llenaTiposProducto(this.fproductosMultiSelect.value[this.fproductosMultiSelect.value.length - 1]);
    }

    public seleccionaTipoProducto() {
        if (!this.estaVacio(this.ftiposproductosMultiSelect.value)) {
            this.ctipoproductoseleccionados = [...this.ftiposproductosMultiSelect.value];
        } else {
            this.ctipoproductoseleccionados = null;
        }
        this.todostiposproductos = (this.ftiposproductosMultiSelect.allSelected()) ? true : false;
    }

    public seleccionaEstado() {
        if (!this.estaVacio(this.festadosMultiSelect.value)) {
            this.cestadosseleccionados = [...this.festadosMultiSelect.value];
        } else {
            this.cestadosseleccionados = null;
        }
        this.todosestados = (this.festadosMultiSelect.allSelected()) ? true : false;
    }

    public llenaAgencias(csucursal: number, nombreSucursal: string) {
        if (this.estaVacio(csucursal)) {
            return;
        }
        for (const i in this.lagenciastodos) {
            if (this.lagenciastodos.hasOwnProperty(i)) {
                const item = this.lagenciastodos[i];
                if (item.pk.csucursal === csucursal) {
                    this.lagencias.push({ label: nombreSucursal + ' - ' + item.nombre, value: item.pk.cagencia });
                }
            }
        }
    }

    public llenaTiposProducto(cproducto: any) {
        this.ltiposproducto = [];
        this.ctipoproductoseleccionados = [];
        if (this.estaVacio(cproducto)) {
            return;
        }
        for (const i in this.ltiposproductotodos) {
            if (this.ltiposproductotodos.hasOwnProperty(i)) {
                const item = this.ltiposproductotodos[i];
                if (item.pk.cproducto === cproducto) {
                    this.ltiposproducto.push({ label: item.nombre, value: item.pk.ctipoproducto });
                }
            }
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrosSucursal: any = { 'pk_ccompania': this.appService.dtoServicios.mradicacion.ccompania };
        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', mfiltrosSucursal, null);
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenaListaCatalogo, 'pk.csucursal', null, false);

        const mfiltrosAgencia: any = { 'pk_ccompania': this.appService.dtoServicios.mradicacion.ccompania };
        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', mfiltrosAgencia, null);
        consultaAgencia.cantidad = 100;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastodos, this.llenarAgenciasTodos, null, this.componentehijo);

        const mfiltrosProd: any = { 'pk_cmodulo': 5 };
        const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, {});
        consultaProd.cantidad = 100;
        this.addConsultaCatalogos('PRODUCTO', consultaProd, this.lproductos, this.llenaListaCatalogo, 'pk.cproducto', null, false);

        const mfiltrosTipoProd: any = { 'pk_cmodulo': 5 };
        const consultaTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.nombre', mfiltrosTipoProd, {});
        consultaTipoProd.cantidad = 100;
        this.addConsultaCatalogos('TIPOPRODUCTO', consultaTipoProd, this.ltiposproductotodos, this.llenarTiposProductosTodos, null, this.componentehijo);

        const consultaEstado = super.crearConsulta('TvisEstatus', 'Y', 't.nombre', null, null);
        consultaEstado.cantidad = 100;
        this.addConsultaCatalogos('ESTADO', consultaEstado, this.lestados, this.llenarEstados, 'pk', this.componentehijo, false);

        this.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodos(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        while (pLista.length > 0) {
            pLista.pop();
        }
        for (const i in pListaResp) {
            if (pListaResp.hasOwnProperty(i)) {
                const reg = pListaResp[i];
                pLista.push(reg);
            }
        }

        componentehijo.todossucursales = true;
        componentehijo.todosSucursal();
    }

    public llenarTiposProductosTodos(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        while (pLista.length > 0) {
            pLista.pop();
        }
        for (const i in pListaResp) {
            if (pListaResp.hasOwnProperty(i)) {
                const reg = pListaResp[i];
                pLista.push(reg);
            }
        }

        componentehijo.todosproductos = true;
        componentehijo.todosProducto();
    }

    public llenarEstados(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null,): any {
        super.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio, componentehijo);

        componentehijo.seleccionaEstado();
    }


    filtrarAgneciasPorSucursales(event) {
        if (this.lagencias.length > 1) {
            this.lagencias = [{ label: '...', value: null }]
        }

        const valoresIterar = event.value;
        for (const i in valoresIterar) {
            if (valoresIterar.hasOwnProperty(i)) {
                const item = valoresIterar[i];
                this.llenaAgencias(item.value, item.label);
            }
        }
    }

}
