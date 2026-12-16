import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovTransaccionesComponent } from '../../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { LovDocTipoDocComponent } from '../../../lov/doctipodoc/componentes/lov.docTipoDoc.component';
import { DocTipoTransaccionCampoComponent } from './docTipoTransaccionCampo.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-doctipo-transacicon',
    templateUrl: 'docTipoTransaccion.html',
    standalone: true,
    imports: [SharedModule, LovTransaccionesComponent, LovDocTipoDocComponent, DocTipoTransaccionCampoComponent],
})
export class DocTipoTransaccionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovTransaccionesComponent, { static: false })
    private lovtransacciones: LovTransaccionesComponent;

    @ViewChild(LovDocTipoDocComponent, { static: false })
    private lovDocTipoDoc: LovDocTipoDocComponent;

    @ViewChild(DocTipoTransaccionCampoComponent, { static: true })
    public docTipoTransaccionCampo: DocTipoTransaccionCampoComponent;

    private existeporproducto = false;
    public ltiporequisito: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TdocTipoTransaccion', 'TIPODOCTRANSACCION', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        if (!this.esParametrizacionValida()) {
            return;
        }
        if (this.estaVacio(this.mfiltros.ctransaccion)) {
            this.mostrarMensajeError('TRANSACCIÓN REQUERIDA');
            return;
        }
        // if (this.estaVacio(this.mfiltros.ctiporequisito)) {
        //   this.mostrarMensajeError('TIPO REQUISITO REQUERIDO');
        //   return;
        // }
        super.crearNuevo();
        if (!this.estaVacio(this.mfiltros.cmodulo)) {
            this.registro.cmodulo = this.mfiltros.cmodulo;
        }
        if (!this.estaVacio(this.mfiltros.ctransaccion)) {
            this.registro.ctransaccion = this.mfiltros.ctransaccion;
        }
        this.registro.activo = true;
        ///////////
        this.registro.ctiporequisito = this.mfiltros.ctiporequisito;
    }

    actualizar() {
        if (this.registro.esnuevo) {
            for (const item of this.lregistros) {
                if (this.registro.cmodelo == item.cmodelo && this.registro.ctipodocumento == item.ctipodocumento) {
                    this.mostrarMensajeError('TIPO DE DOCUMENTO YA EXISTE');
                    return;
                }
            }
        }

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

        this.docTipoTransaccionCampo.registroTran = this.registro;
        this.docTipoTransaccionCampo.consultar();
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.orden', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TdocModelo', 'nombre', 'nmodelo', 'i.pk=t.pk.cmodelo');
        consulta.addSubquery('TdocTipoDocumento', 'nombre', 'ntipodocumento', 'i.pk.cmodelo=t.pk.cmodelo and i.pk.ctipodocumento=t.pk.ctipodocumento');
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mfiltros.ctransaccion)) {
            this.mostrarMensajeError('TRANSACCIÓN REQUERIDA');
            return;
        }
        if (this.estaVacio(this.mfiltros.ctiporequisito)) {
            this.mostrarMensajeError('TIPO REQUISITO REQUERIDO');
            return;
        }
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        // Limpiar encerar manualmente los registros de: lregistros
        resp[this.docTipoTransaccionCampo.alias] = [];
        this.docTipoTransaccionCampo.postQueryEntityBean(resp);
        //

        if (resp.cod === 'OK') {
            this.existeporproducto = false;
            for (const i in this.lregistros) {
                if (this.lregistros.hasOwnProperty(i)) {
                    const item = this.lregistros[i];
                    if (!this.estaVacio(item.cproducto)) {
                        this.existeporproducto = true;
                        break;
                    }
                }
            }
            this.esParametrizacionValida();
        }
    }

    esParametrizacionValida() {
        if (this.existeporproducto) {
            this.lregistros = [];
            this.mostrarMensajeError('YA EXISTE UNA PARAMETRIZACIÓN POR PRODUCTO');
            return false;
        } else {
            return true;
        }
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.docTipoTransaccionCampo.alias, this.docTipoTransaccionCampo.getMantenimiento(2));

        super.grabar();
    }

    validaGrabar() {
        return this.esParametrizacionValida();
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.docTipoTransaccionCampo.postCommit(resp, this.getDtoMantenimiento(this.docTipoTransaccionCampo.alias));
    }

    mostrarLovTransacciones(): void {
        this.lovtransacciones.showDialog();
    }

    fijarLovTransaccionesSelec(reg: any): void {
        this.ltiporequisito = [];
        if (reg.registro !== undefined) {
            this.mcampos.ntransaccion = reg.registro.nombre;
            this.mfiltros.cmodulo = reg.registro.pk.cmodulo;
            this.mfiltros.ctransaccion = reg.registro.pk.ctransaccion;
            this.consultarCatalogosTipoRequisito();
        }
    }

    mostrarLovTipoDocumento(): void {
        this.lovDocTipoDoc.showDialog();
    }

    fijarLovTipoDocumento(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.mdatos.nmodelo = reg.registro.mdatos.nmodelo;
            this.registro.mdatos.ntipodocumento = reg.registro.nombre;
            this.registro.cmodelo = reg.registro.pk.cmodelo;
            this.registro.ctipodocumento = reg.registro.pk.ctipodocumento;
        }
    }

    consultarCatalogosTipoRequisito(): void {
        if (this.estaVacio(this.mfiltros.ctransaccion)) {
            this.mostrarMensajeError('TRANSACCION REQUERIDA');
            return;
        }
        this.encerarConsultaCatalogos();

        const mfiltroEspecie = { cmodulo: this.mfiltros.cmodulo };
        const consTipoEspecie = super.crearConsulta('TdocTipoRequisito', 'Y', 't.nombre', null, null, mfiltroEspecie);
        consTipoEspecie.cantidad = 100;
        this.addConsultaCatalogos('TIPOREQUISITO', consTipoEspecie, this.ltiporequisito, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }
}
