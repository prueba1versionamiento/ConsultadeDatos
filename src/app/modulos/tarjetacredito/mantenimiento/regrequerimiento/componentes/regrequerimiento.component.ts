import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovParametrizacionComponent } from '@cima/modulos/tarjetacredito/lov/lovparametrizacion/componentes/lov.parametrizacion.component';
import { LovOperacionTarjetaComponent } from '@cima/modulos/tarjetacredito/lov/operacion/componentes/lov.operacionTarjeta.component';
import { Iparametrizacion } from '../../../interfaces/parametrizacion.interface';
import { InputNumberModule } from 'primeng/inputnumber';
import { transform } from 'ol/proj.js';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';

@Component({
    selector: 'app-reg-requerimiento',
    templateUrl: 'regrequerimiento.html',
    standalone: false
})
export class RegRequerimientoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovParametrizacionComponent, { static: false })
    private lovParametrizacion: LovParametrizacionComponent;

    @ViewChild(LovOperacionTarjetaComponent, { static: true })
    lovOperacionTarjeta: LovOperacionTarjetaComponent;

    muestrafechaAux = this.fechaToString(this.fechaactual);

    public todos = false;

    habilitar: boolean = false;

    band = false;

    plazoAux = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtcRegRequerimiento', 'TTCREGREQUERIMIENTO', false, true);
        this.componentehijo = this;

    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultar();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk = null;
        this.habilitar = false;
        this.band = false;
        this.plazoAux = false;
        this.lovOperacionTarjeta.mcampos.numerocuenta = null;
        this.lovOperacionTarjeta.mcampos.cmoneda = null;
        this.lovOperacionTarjeta.mcampos.cpersona = null;
        this.lovOperacionTarjeta.mcampos.npersona = null;
        this.lovOperacionTarjeta.mcampos.identificacion = null;
        this.registro.fechaservicio = this.muestrafechaAux;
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
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();

    }

    public crearDtoConsulta() {
        const script = `select t from TtcRegRequerimiento t where t.estado = 1 and t.cagencia = ${this.appService.dtoServicios.mradicacion.cagencia} and t.csucursal = ${this.appService.dtoServicios.mradicacion.csucursal}`;

        this.rqConsulta.consulta = {
            TTCREGREQUERIMIENTO: {
                lista: true,
                query: script
            }
        };
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTACFDBATCH';
    }

    selectParamPadre(data: Iparametrizacion) {
        this.registro.cservicio = data.pk;
        this.registro.detalleservicio = data.descripcion_servicio;
        this.registro.monto = data.costo;
        this.plazoAux = data.tieneplazo;
        if (!this.plazoAux) {
            this.registro.plazo = null;
        }
    }

    public fijarFiltrosConsulta() {
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.lregistros = [];
        super.postQueryEntityBean(resp);
        if (resp.cod === 'OK') {
            this.lregistros = resp.TTCREGREQUERIMIENTO;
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

    seleccionarTodos() {
        /**for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                this.lregistros[i].recibeplastico = this.todos;
            }
        }**/
    }

    /**Muestra lov de ParametrizacionServicio */
    mostrarLovParametrizacion(): void {
        this.lovParametrizacion.showDialog();
    }

    fijarLovOperacionSelec(reg: any): void {
        this.limpiarMensajes();
        this.mfiltros.pk_coperacion = reg.registro.coperacion;
        this.mcampos.coperacion = reg.registro.coperacion;
        // this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.csolicitud = reg.registro.csolicitud;
        this.registro.cagencia = this.appService.dtoServicios.mradicacion.cagencia; //reg.registro.cagencia;
        this.registro.csucursal = this.appService.dtoServicios.mradicacion.csucursal; //reg.registro.csucursal;
        this.registro.cpersona = reg.registro.cpersona;
        this.registro.cuentath = reg.registro.numerocuenta;
        this.registro.nombreth = reg.registro.npersona;

    }

    // Permite numeros y decimales
    permitirDecimales(event: any) {
        const captura = (event.which) ? event.which : event.keyCode;
        if (captura !== 46 && captura > 31
            && (captura < 48 || captura > 57)) {
            event.preventDefault();
            return false;
        }
        return true;
    }

    //solo numeros
    permitirNumeros(event: any) {
        const captura = (event.which) ? event.which : event.keyCode;
        if (captura < 48 || captura > 57) {
            event.preventDefault();
            return false;
        }
        return true;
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
