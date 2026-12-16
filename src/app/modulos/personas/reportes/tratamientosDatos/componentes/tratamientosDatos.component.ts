import { SelectItem } from 'primeng/api';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';


import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-tratamiento-datos',
    templateUrl: 'tratamientosDatos.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent]
})
export class TratamientosDatosComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('tratamientodatos', { static: false })
    public jasperTratamientoDatos: JasperComponent;

    @ViewChild('tratamientodatosing', { static: false })
    public jasperTratamientoDatosIng: JasperComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovusuarios: LovUsuariosComponent;

    @ViewChild(LovOperVistaComponent, { static: false })
    lovOperacion: LovOperVistaComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: any = [];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public lsucursales2: SelectItem[] = [];
    public lSucursales2Original: SelectItem[] = [];
    public llibretas = [];
    public moperacion: any = {};
    public msaldos: any = {};
    public total = 0;
    public ltipocondiciongiro: SelectItem[] = [{ label: '...', value: null }];
    public crolUsuario = "0";
    public todasLasSucursales = true;
    public permitirTodo = false;
    public permitirAgencia = false;
    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'TPerTratamientosDatos', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        this.crolUsuario = this.appService.crol;
        this.mfiltros.cusuario = 0;
        super.init(this.formFiltros);
        this.consultarCatalogos();

    }

    // Inicia CONSULTA *********************
    consultar() {
        super.consultar();
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
    }
    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    fijarListaAgencias(csucursal: any) {
        this.lagencias = [];
        this.mcampos.ageinicio = 1;
        this.lagencias.push({ label: '...', value: null });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
    }
    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();
        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenaListaCatalogo, 'pk.csucursal', null, false);
        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);
        this.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
        componente.consultar();
    }

    // Actualiza sucursal de inicio y fin.
    public actualizarTodasSucursales() {
        this.cambiarTodas();
    }
    cambiarTodas(): void {

        this.lsucursales.forEach((a, i) => {
            if (Number(a.value) === Number(this.mcampos.sucinicio)) {
                this.lsucursales[i].label = 'TODAS';
                return;
            }
        });

        while (this.lsucursales2.length > 0) {
            this.lsucursales2.pop();
        }

        this.lSucursales2Original.forEach(a => {
            this.lsucursales2.push({ label: a.label, value: a.value });
        }
        );

        this.lsucursales2.forEach((a, j) => {
            if (Number(a.value) === Number(this.mcampos.sucfin)) {
                this.lsucursales2[j].label = 'TODAS';
                return;
            }
        });
    }

    mostrarLovUsuarios(): void {
        if (!this.permitirTodo && this.permitirAgencia) {
            this.lovusuarios.mostrarSucursal = false;
            this.lovusuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.lovusuarios.consultar();
        }
        this.lovusuarios.showDialog();

    }
    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }
    public descargarReporte(): void {
        this.jasperTratamientoDatos.encerar();
        this.jasperTratamientoDatos.nombreReporteJasper = '3/reportetratamientodatos_actualizacion.jasper';
        this.jasperTratamientoDatos.nombreArchivo = 'REPORTE DEL CONSENTIMIENTO DE TRATAMIENTO DE DATOS - ACTUALIZACIÓN';
        this.jasperTratamientoDatos.parametros.cusuarioreporte = this.mfiltros.cusuario.toString();
        this.jasperTratamientoDatos.parametros
        if (typeof this.mcampos.sucinicio === 'undefined' || this.mcampos.sucinicio === 99 || this.todasLasSucursales == true) {
            this.mcampos.sucinicio = 0;
        }
        this.jasperTratamientoDatos.parametros.csucursalreporte = this.mcampos.sucinicio;

        if (this.tran === 147) {
            this.jasperTratamientoDatos.parametros.cusuarioreporte = this.appService.dtoServicios.mradicacion.cusuario.toString();
            this.jasperTratamientoDatos.parametros.csucursalreporte = this.appService.dtoServicios.mradicacion.csucursal;
        }
        if (this.tran === 146) {
            this.jasperTratamientoDatos.parametros.cusuarioreporte = this.mfiltros.cusuario.toString();
            this.jasperTratamientoDatos.parametros.csucursalreporte = this.appService.dtoServicios.mradicacion.csucursal;
        }
        this.jasperTratamientoDatos.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasperTratamientoDatos.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
        this.jasperTratamientoDatos.generaReporteCore();
    }

    public descargarReporteIngreso(): void {
        this.jasperTratamientoDatosIng.encerar();
        this.jasperTratamientoDatosIng.nombreReporteJasper = '3/reportetratamientodatos_ingresos.jasper';
        this.jasperTratamientoDatosIng.nombreArchivo = 'REPORTE DEL CONSENTIMIENTO DE TRATAMIENTO DE DATOS - NUEVOS';
        this.jasperTratamientoDatosIng.parametros.cusuarioreporte = this.mfiltros.cusuario.toString();
        this.jasperTratamientoDatosIng.parametros
        if (typeof this.mcampos.sucinicio === 'undefined' || this.mcampos.sucinicio === 99 || this.todasLasSucursales == true) {
            this.mcampos.sucinicio = 0;
        }
        this.jasperTratamientoDatosIng.parametros.csucursalreporte = this.mcampos.sucinicio;

        if (this.tran === 147) {
            this.jasperTratamientoDatosIng.parametros.cusuarioreporte = this.appService.dtoServicios.mradicacion.cusuario.toString();
            this.jasperTratamientoDatosIng.parametros.csucursalreporte = this.appService.dtoServicios.mradicacion.csucursal;
        }
        if (this.tran === 146) {
            this.jasperTratamientoDatosIng.parametros.cusuarioreporte = this.mfiltros.cusuario.toString();
            this.jasperTratamientoDatosIng.parametros.csucursalreporte = this.appService.dtoServicios.mradicacion.csucursal;
        }
        this.jasperTratamientoDatosIng.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasperTratamientoDatosIng.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
        this.jasperTratamientoDatosIng.generaReporteCore();
    }
}
