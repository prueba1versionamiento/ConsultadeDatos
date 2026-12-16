import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-dpf-vigentesag',
    templateUrl: 'dpfVigentesAg.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent],
})
export class DpfVigentesAgComponent extends BaseComponent implements OnInit {

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild('plazo', { static: false })
    public jasper: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lsucursales2: SelectItem[] = [];
    public lSucursalesOriginal: SelectItem[] = [];
    public lSucursales2Original: SelectItem[] = [];
    public lagenciastotal: any = [];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public todasLasSucursales = true;
    public dpfVigentesAg = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'DPFVIGENTESAG', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        if (this.tran === 616) {
            this.dpfVigentesAg = true;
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
                this.lsucursales[i].value = '0'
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
                this.lsucursales[j].value = '0'
                return;
            }
        });
    }

    fijarListaAgencias(csucursal: any) {
        console.log(csucursal);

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
        this.jasper.nombreReporteJasper = '6/dpf_vigentesag.jasper';
        this.jasper.nombreArchivo = 'DPF_VIGENTE_AGENCIA';
        if (this.mcampos.sucinicio) {
            this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
            this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;
        } else {
            this.jasper.parametros.csucursalope = null;
            this.jasper.parametros.cagenciaope = null;
        }
        this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
        if (this.tran === 316) {
            if (this.mcampos.cusuario) {
                this.jasper.parametros.cusuariodpf = this.mcampos.cusuario;
            }
            this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;
        }
        if (this.tran === 416) {
            this.jasper.parametros.cusuariodpf = this.appService.dtoServicios.mradicacion.cusuario;
        }
        this.jasper.generaReporteCore();
    }

    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }

    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }
}
