import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-rep-especies',
    templateUrl: 'repEspecies.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent]
})
export class RepEspeciesComponent extends BaseComponent implements OnInit, AfterViewInit {
    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(JasperComponent, { static: false })

    public jasper: JasperComponent;
    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lestados: SelectItem[] = [{ label: '...', value: null }];
    public cestadosseleccionados: any;
    public todasLasSucursales = true;
    public todosestados = true;
    public lagenciastotal: any = [];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public lsucursales2: SelectItem[] = [];
    public lSucursalesOriginal: SelectItem[] = [];
    public lSucursales2Original: SelectItem[] = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'ESPECIES', false, false);
        this.lestados.push({ label: 'VIGENTE', value: 1 });
        this.lestados.push({ label: 'ANULADO', value: -1 });
        this.lestados.push({ label: 'PENDIENTE', value: 2 });
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        this.cestadosseleccionados = 0;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    public postQuery(resp: any) {
    }

    grabar(): void {
    }

    public postCommit(resp: any) {
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();
        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');
        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo);
        this.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;

        if (componente.lsucursales.length > 1) {
            componente.mcampos.csucursal = componente.appService.dtoServicios.mradicacion.csucursal;
            componente.fijarListaAgencias(componente.mcampos.csucursal);
        }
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

    public cambiarSucursal(event: any) {
        this.fijarListaAgencias(Number(event.value));
    }

    public cambiarAgencia(event: any) {
        this.consultar();
    }

    public todosEstado() {
        if (this.todosestados) {
            this.cestadosseleccionados = 0;
        }
    }

    fijarListaAgencias(csucursal: any) {
        this.lagencias = [];
        this.mcampos.ageinicio = 1;
        this.lagencias.push({ label: 'PRINCIPAL', value: 1 });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value.csucursal === Number(csucursal)) {

                    this.lagencias.push({ label: 'PRINCIPAL', value: 1 });

                    //this.lagencias.push({ label: reg.label, value: reg.value.cagencia });
                }
            }
        }
        this.mfiltros.cagencia = this.lagencias[1].value;
        this.consultar();
    }

    public llenarEstados(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null,): any {
        super.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio, componentehijo);
        componentehijo.todosestados = true;
        componentehijo.todosEstado();
    }

    public descargarReporte(): void {
        this.jasper.parametros.cusuarioespecie = '';
        this.jasper.nombreReporteJasper = '6/especies.jasper';
        this.jasper.nombreArchivo = 'INVENTARIO_ESPECIES';
        // Agregar parametros

        if (this.todasLasSucursales) {
            this.jasper.parametros.csucursalespecie = 0;
            this.jasper.parametros.cagenciaespecie = 0;
        } else {
            this.jasper.parametros.csucursalespecie = this.mcampos.sucinicio;
            this.jasper.parametros.cagenciaespecie = this.mcampos.ageinicio;
        }

        if (this.tran === 367) {
            this.jasper.parametros.csucursalespecie = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasper.parametros.cagenciaespecie = this.appService.dtoServicios.mradicacion.cagencia;
            if (this.mcampos.cusuario) {
                this.jasper.parametros.cusuarioespecie = this.mcampos.cusuario;
            }
        }

        if (this.tran === 467) {
            this.jasper.parametros.csucursalespecie = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasper.parametros.cagenciaespecie = this.appService.dtoServicios.mradicacion.cagencia;
            this.jasper.parametros.cusuarioespecie = this.appService.dtoServicios.mradicacion.cusuario;
        }

        this.jasper.parametros.estadoespecie = this.cestadosseleccionados;
        this.jasper.parametros.finicio = this.fechaToInteger(new Date(this.mfiltros.finicio)).toString();
        this.jasper.parametros.ffin = this.fechaToInteger(new Date(this.mfiltros.ffin)).toString();

        this.jasper.generaReporteCore();
    }


    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }

    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }
}
