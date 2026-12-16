import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { LovOperInventarioComponent } from '@cima/modulos/inventarios/lov/oper/componentes/lov.operInventario.component';

@Component({
    selector: 'app-inventario-pendiente',
    templateUrl: 'inventarioPendienteRecepcion.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovOperInventarioComponent, LovUsuariosComponent]
})
export class InventarioPendienteRecepcionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    public lbodega: SelectItem[] = [{ label: '...', value: null }];
    public lsucursales: SelectItem[] = [{ label: '...', value: null }];


    public lbodegatotal: any[] = [];
    public lbodegaorigen: SelectItem[] = [{ label: '...', value: null }];
    public lbodegadestino: SelectItem[] = [{ label: '...', value: null }];
    public lagenciasorigen: SelectItem[] = [{ label: '...', value: null }];
    public lagenciasdestino: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];

    @ViewChild('jasper', { static: false })
    public jasper: JasperComponent;

    public lheadercols = [];

    public lconsolidado = [];

    public ldetallado = [];

    public totalpago = 0;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'INVENTARIOCONSOLIDADO', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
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

    public cambiarAgencia(event: any, esorigen: boolean) {
        if (esorigen) {
            this.fijarListaBovedasOrigen(this.mcampos.csucursaldestino, Number(event.value));
        } else {
            this.fijarListaBovedasDestino(this.mcampos.csucursaldestino, Number(event.value));
        }
    }

    public cambiarSucursal(event: any, esorigen: boolean) {
        if (esorigen) {
            this.fijarListaAgenciasOrigen(Number(event.value));
            const [nsucursal] = this.lsucursales.filter(o => { return o.value == Number(event.value) });
            if (!this.estaVacio(this.mcampos.cagenciaorigen)) {
                this.fijarListaBovedasOrigen(this.mcampos.csucursalorigen, this.mcampos.cagenciaorigen);
            }
        } else {
            this.fijarListaAgenciasDestino(Number(event.value));
            const [nsucursal] = this.lsucursales.filter(o => { return o.value == Number(event.value) });
            if (!this.estaVacio(this.mcampos.cagenciadestino)) {
                this.fijarListaBovedasDestino(this.mcampos.csucursaldestino, this.mcampos.cagenciadestino);
            }
        }
    }

    fijarListaBovedasOrigen(csucursal: any, cagencia: any) {
        if (!this.estaVacio(this.lbodegatotal)) {
            this.lbodegaorigen = this.lbodegatotal.filter(o => { return o.csucursal == csucursal && o.cagencia == cagencia })
                .map(o => { return { label: o.nombre, value: o.pk } });
            this.lbodegaorigen.unshift({ label: '...', value: null });
        }
    }

    fijarListaBovedasDestino(csucursal: any, cagencia: any) {
        if (!this.estaVacio(this.lbodegatotal)) {
            this.lbodegadestino = this.lbodegatotal.filter(o => { return o.csucursal == csucursal && o.cagencia == cagencia })
                .map(o => { return { label: o.nombre, value: o.pk } });
            this.lbodegadestino.unshift({ label: '...', value: null });
        }
    }

    fijarListaAgenciasOrigen(csucursal: any) {
        this.lagenciasorigen = [];
        this.lagenciasorigen.push({ label: '...', value: null });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value.csucursal === Number(csucursal)) {
                    this.lagenciasorigen.push({ label: reg.label, value: reg.value.cagencia });
                }
            }
        }
        this.mcampos.cagenciaorigen = this.lagenciasorigen[1].value;
    }

    fijarListaAgenciasDestino(csucursal: any) {
        this.lagenciasdestino = [];
        this.lagenciasdestino.push({ label: '...', value: null });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value.csucursal === Number(csucursal)) {
                    this.lagenciasdestino.push({ label: reg.label, value: reg.value.cagencia });
                }
            }
        }
        this.mcampos.cagenciadestino = this.lagenciasdestino[1].value;
    }



    public descargarReporte(): void {

        if (this.estaVacio(this.mcampos.fdesde)) {
            this.mostrarMensajeError('FILTROS REQUERIDOS');
            return;
        }

        if (this.estaVacio(this.mcampos.fhasta)) {
            this.mostrarMensajeError('FILTROS REQUERIDOS');
            return;
        }

        this.jasper.nombreReporteJasper = '30/inventario_pro_pendientes_recep.jasper';
        this.jasper.nombreArchivo = 'REPORTE PRODUCTOS PENDIENTES DE RECEPCIÓN';
        this.jasper.parametros.fdesde = super.fechaToInteger(this.mcampos.fdesde);
        this.jasper.parametros.fhasta = super.fechaToInteger(this.mcampos.fhasta);

        if (!this.estaVacio(this.mcampos.cusuario)) {
            this.jasper.parametros.cusuarioorigen = this.mcampos.cusuario;
        } else {
            delete this.jasper.parametros.cusuarioorigen;
        }

        if (!this.estaVacio(this.mcampos.csucursalorigen)) {
            this.jasper.parametros.csucursalorigen = this.mcampos.csucursalorigen;
        } else {
            delete this.jasper.parametros.csucursalorigen;
        }

        if (!this.estaVacio(this.mcampos.cbodegaorigen)) {
            this.jasper.parametros.cbodegaorigen = this.mcampos.cbodegaorigen;
        } else {
            delete this.jasper.parametros.cbodegaorigen;
        }

        //destino
        if (!this.estaVacio(this.mcampos.csucursaldestino)) {
            this.jasper.parametros.csucursaldestino = this.mcampos.csucursaldestino;
        } else {
            delete this.jasper.parametros.csucursaldestino;
        }

        if (!this.estaVacio(this.mcampos.cbodegadestino)) {
            this.jasper.parametros.cbodegadestino = this.mcampos.cbodegadestino;
        } else {
            delete this.jasper.parametros.cbodegadestino;
        }


        if (!this.estaVacio(this.mcampos.coperacion)) {
            this.jasper.parametros.coperacion = this.mcampos.coperacion;
        } else {
            delete this.jasper.parametros.coperacion;
        }


        this.jasper.generaReporteCore();
    }


    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaBodega = super.crearConsulta('TinvBodega', 'Y', 't.nombre', {}, {}, {});
        consultaBodega.cantidad = 100;
        this.addConsultaCatalogos('BODEGA', consultaBodega, null, null, null);

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 50;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo);

        this.ejecutarConsultaCatalogos();
    }


    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionInventarioSelec(reg: any): void {
        this.mcampos.coperacion = Number(reg.registro.coperacion);
        this.mcampos.nombre = reg.registro.nombre;
    }

    postQueryCatalogos(resp) {
        if (!this.estaVacio(resp.BODEGA)) {
            this.lbodegatotal = resp.BODEGA;
        }
    }

    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cusuario = reg.registro.mdatos.cusuario;
            this.registro.mdatos.npersona = reg.registro.mdatos.npersona;
            this.mcampos.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.cpersonaenvia = reg.registro.mdatos.cpersona;
        }
    }

    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }



}
