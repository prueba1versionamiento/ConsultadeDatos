import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { AfterViewInit } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-cta-basica',
    templateUrl: 'transaccionesTerceros.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, JasperModule]
})
export class TransaccionesTercerosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('vista', { static: false })
    public jasper: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lsucursales2: SelectItem[] = [];
    public lSucursalesOriginal: SelectItem[] = [];
    public lSucursales2Original: SelectItem[] = [];
    public lagenciastotal: any = [];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public todasLasSucursales = true;

    maxDateHasta: Date | null = null;
    yearRange: string = '';

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'TRANSTERCEROS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        if (this.tran != 619) {
            this.mcampos.finicio = this.fechaactual;
            this.mcampos.ffin = this.fechaactual;
            this.mcampos.fproceso = this.fechaactual;
        }

    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    // Inicia CONSULTA *********************
    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }
    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.identificacion = reg.registro.identificacion;
        }
    }



    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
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

    hasta(): void {

        while (this.lsucursales2.length > 0) {
            this.lsucursales2.pop();
        }

        this.lsucursales.forEach((a, i) => {
            if (Number(a.value) >= Number(this.mcampos.sucinicio)) {
                this.lsucursales2.push({ label: a.label, value: a.value });
            }
        });

    }

    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = '5/transacciones_terceros.jasper';
        this.jasper.nombreArchivo = 'REPORTE_TRANSACCIONES_DE_TERCEROS';

        // Agregar parametros

        if (this.todasLasSucursales) {
            this.jasper.parametros.csucursalope = 0;
        } else {
            this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
        }
        this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
        if (this.mcampos.identificacion == null) {
            this.jasper.parametros.identificacion = '0';
        } else {
            this.jasper.parametros.identificacion = this.mcampos.identificacion;
        }

        this.jasper.generaReporteCore();
    }

    actualizarMaxDate() {
        if (this.mfiltros.finicio) {
            if (this.todasLasSucursales) {
                const fechaDesde = new Date(this.mfiltros.finicio);
                fechaDesde.setHours(0, 0, 0, 0);
                const fechaHasta = new Date(fechaDesde);
                fechaHasta.setMonth(fechaHasta.getMonth() + 6); // Añadir seis meses a la fecha seleccionada
                fechaHasta.setHours(23, 59, 59, 999);
                this.maxDateHasta = fechaHasta;
                const anioInicio = this.mfiltros.finicio.getFullYear();
                const anioFin = this.maxDateHasta.getFullYear();
                // Si cae en el mismo año, ampliar en 1
                this.yearRange = (anioInicio === anioFin)
                    ? `${anioInicio - 1}:${anioFin + 1}`
                    : `${anioInicio}:${anioFin}`;
            }
            else {
                const fechaDesde = new Date(this.mfiltros.finicio);
                const fechaHasta = new Date(fechaDesde);
                fechaHasta.setMonth(fechaHasta.getMonth() + 12); // Añadir 12 meses a la fecha seleccionada
                this.maxDateHasta = fechaHasta;
                const anioInicio = this.mfiltros.finicio.getFullYear();
                const anioFin = this.maxDateHasta.getFullYear();
                this.yearRange = `${anioInicio}:${anioFin}`;
            }
        }
    }
}
