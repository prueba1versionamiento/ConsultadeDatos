import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { InputNumberModule } from 'primeng/inputnumber';

import { LovParametrizacionComponent } from "@cima/modulos/tarjetacredito/lov/lovparametrizacion/componentes/lov.parametrizacion.component";
import { Iparametrizacion } from "@cima/modulos/tarjetacredito/interfaces/parametrizacion.interface";
import { ItcrCatalogoDetalle } from "@cima/modulos/tarjetacredito/interfaces/tcrcatalogodetalle.interface";
import { LovOperacionTarjetaComponent } from "@cima/modulos/tarjetacredito/lov/operacion/componentes/lov.operacionTarjeta.component";

@Component({
    selector: "app-solicitud-servicio",
    templateUrl: "solicitudservicio.html",
    standalone: false
})
export class SolicitudServicioComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperacionTarjetaComponent, { static: true })
    lovOperacionTarjeta: LovOperacionTarjetaComponent

    @ViewChild(LovParametrizacionComponent, { static: true })
    lovParametrizacion: LovParametrizacionComponent;

    ldetalleservicio: any[] = [];

    band = true;

    estadoAux;

    ldetalleservicioAux: any;
    lcatalogodetalleAux: any;

    habilitar: boolean = false;
    lcatalogodetalle: SelectItem[] = [];

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "SolicitudServicio",
            "SOLICITUDSERVICIO",
            false,
            true
        );
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultar();
    }

    ngAfterViewInit() { }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk = null;
        this.habilitar = false;
        this.registro.fechaServicio = this.fechaToString(this.fechaactual);
        this.lovOperacionTarjeta.mcampos.numerocuenta = null;
        this.lovOperacionTarjeta.mcampos.cmoneda = null;
        this.lovOperacionTarjeta.mcampos.cpersona = null;
        this.lovOperacionTarjeta.mcampos.npersona = null;
        this.lovOperacionTarjeta.mcampos.identificacion = null;
        this.estadoAux = '';
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);

        this.habilitar = true;
        this.ldetalleservicioAux = this.ldetalleservicio.find(p => p.cservicio === registro.tipoServicio
            && p.ccatalogodetalle === registro.ccatalogodetalleestado);
        this.lcatalogodetalleAux = this.lcatalogodetalle.find(p => p.value === registro.ccatalogodetalleestado);

        this.estadoAux = registro.ccatalogodetalleestado;
        if (this.ldetalleservicioAux !== undefined) {
            this.registro.detalleServicio = this.ldetalleservicioAux.detalle_servicio;
        }
        else {
            this.registro.detalleServicio = '';
            this.estadoAux = '';
        }
    }

    selectParametrizacionPadre(data: Iparametrizacion) {
        this.registro.tipoServicio = data.pk;
        this.registro.detalleServicio = data.descripcion_servicio;
        this.registro.monto = data.costo;
    }

    capturarCatalogoDetalle(event: any) {

        this.registro.ccatalogodetalleestado = event.value.pk.ccatalogodetalle;
        this.registro.ccatalogoestado = event.value.pk.ccatalogo;
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.rqConsulta.consulta = {
            SOLICITUDSERVICIO: {
                lista: true,
                query: `select s from SolicitudServicio s where s.estado = 1 and s.cagencia = ${this.appService.dtoServicios.mradicacion.cagencia} and s.csucursal = ${this.appService.dtoServicios.mradicacion.csucursal}`,
            },
            CATALOGODETALLESERVICIO: {
                lista: true,
                query: `Select t from TcrCatalogoDetalle t where t.estado = 1 and t.pk.ccatalogo='std-ss'`,
            },
            PARAMETRIZACIONSERVICIO: {
                lista: true,
                nativa: true,
                query: `Select t.CSERVICIO as cservicio, t.DESCRIPCION_SERVICIO as detalle_servicio, t2.NOMBRE as nombreestado , t2.CCATALOGODETALLE as ccatalogodetalle from TTCPARAMETRIZACIONSERVICIO t right join SOLICITUDSERVICIO s on t.CSERVICIO = s.CSERVICIO right join TCRCATALOGODETALLE t2 on s.CCATALOGODETALLEESTADO = t2.CCATALOGODETALLE  where t.ESTADO = 1`,
            },
        };
        this.rqConsulta.CODIGOCONSULTA = "CONSULTACFDBATCH";
    }

    public fijarFiltrosConsulta() { }

    showDialogLovParametrizacion() {
        this.lovParametrizacion.showDialog();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.lregistros = [];
        this.lcatalogodetalle = [];
        super.postQueryEntityBean(resp);
        if (resp.cod === "OK") {
            this.lregistros = resp.SOLICITUDSERVICIO;
            if ('CATALOGODETALLESERVICIO' in resp) {
                let refact: ItcrCatalogoDetalle[] = resp.CATALOGODETALLESERVICIO;
                let reg = refact.map(v => {
                    return {
                        label: v.nombre,
                        value: v.pk.ccatalogodetalle
                    };
                });
                this.lcatalogodetalle = this.lcatalogodetalle.concat(reg);
            }
            this.ldetalleservicio = resp.PARAMETRIZACIONSERVICIO;

        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = [];
        this.crearDtoMantenimiento();
        let listamantenimineto = [];
        if (this.lmantenimiento.length > 0) {
            this.lmantenimiento.forEach((dtoMantenimiento) => {
                let objMantenimiento = {};
                objMantenimiento["bean"] = dtoMantenimiento.mantenimiento.bean;
                objMantenimiento["linsertar"] =
                    dtoMantenimiento.mantenimiento.ins;
                objMantenimiento["lmodificar"] =
                    dtoMantenimiento.mantenimiento.upd;
                objMantenimiento["leliminar"] =
                    dtoMantenimiento.mantenimiento.del;
                if (
                    dtoMantenimiento.mantenimiento.ins.length > 0 ||
                    dtoMantenimiento.mantenimiento.upd.length > 0 ||
                    dtoMantenimiento.mantenimiento.del.length > 0
                )
                    listamantenimineto.push(objMantenimiento);
            });

            this.lmantenimiento = [];
        }
        if (listamantenimineto.length > 0) {
            this.rqMantenimiento.mantenimiento = listamantenimineto;
            super.grabar();
        } else {
            this.mostrarMensajeError("NO EXISTE MANTENIMIENTO A REALIZAR");
        }
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === "OK") {
            this.consultar();
        }
    }


    fijarLovOperacionSelec(reg: any): void {
        this.limpiarMensajes();
        this.mfiltros.pk_coperacion = reg.registro.coperacion;
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.csolicitud = reg.registro.csolicitud;

        this.registro.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        this.registro.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.registro.cuentaTH = reg.registro.numerocuenta;
        this.registro.nombreTH = reg.registro.npersona;


    }


    seleccionarTodos() {

    }
    permiteEditar(): boolean {
        if (this.registro.monto === 0 || this.registro.monto === null) {
            this.band = false;
        }
        else {
            this.band = true;
        }
        return this.band;
    }
}
