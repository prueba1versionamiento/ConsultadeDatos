import { SelectItem } from 'primeng/api';
import { Component, OnInit, Output, EventEmitter, ViewChild, HostListener, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-lov-impuestos',
    templateUrl: 'lov.impuestos.html',
    standalone: true,
    imports: [SharedModule]
})
export class LovImpuestosComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Output() eventoLov = new EventEmitter();

    /**
     * Tipo de impuesto:
     * P->Es por producto
     * V->Es por proveedor
     * T->Todos
     */
    @Input()
    tipoimpuestofiltro = '';

    displayLov = false;

    public ltipoimpuestotodos = [];
    public ltipoimpuesto: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService, public alertService: AlertService) {
        super(router, appService, 'TtrbImpuesto', 'LOVIMPUESTOS', false);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = '0';
        this.consultarCatalogos();
    }

    consultar() {
        this.mfiltros.activo = true;

        // validar que el campo ctipo impuesto este lleno
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', 'clegal', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        // si -> si es P
        if (this.tipoimpuestofiltro === 'P') {
            consulta.addFiltroEspecial('ctipoimpuesto in (select  ud.pk  from TtrbTipoImpuesto ud where ud.esporproducto = true)', '');
        }
        // si -> si es V
        if (this.tipoimpuestofiltro === 'V') {
            consulta.addFiltroEspecial('ctipoimpuesto in (select  ud.pk  from TtrbTipoImpuesto ud where ud.esporproveedor = true)', '');
        }
        consulta.setCantidad(15);

        consulta.addSubquery('TtrbTipoImpuesto', 'nombre', 'ntipoimpuesto', 'i.pk = t.ctipoimpuesto');
        consulta.addSubquery('TtrbTipoImpuesto', 'esretencion', 'esretencion', 'i.pk = t.ctipoimpuesto');
        consulta.addSubquery('TtrbTipoImpuesto', 'nombre', 'ntipoimpuestoretiene', 'i.pk = t.ctipoimpuestoretiene');

        this.addConsulta(consulta);
        return consulta;
    }

    public getConsulta(): Consulta {
        const consulta = super.getConsulta(this.alias);
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        for (const item of this.lregistros) {
            if (!this.estaVacio(item.porcentaje) && item.ctipoimpuesto == 4) {
                item.mdatos.nombreporcentaje = `${item.porcentaje} % ${item.nombre}`;
            } else {
                item.mdatos.nombreporcentaje = item.nombre;
            }
        }
    }


    grabar(): void {
        this.lmantenimiento = [];
        super.grabar();
    }

    public postCommit(resp: any) {
        this.enproceso = false;
        this.consultar();
    }

    public seleccionaRegistro(evento) {
        this.eventoLov.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.ltipoimpuesto = [];
        this.ltipoimpuesto.push({ label: '...', value: null });
        if (this.estaVacio(this.tipoimpuestofiltro)) {
            this.tipoimpuestofiltro = 'T';
        }

        // si -> si es P
        if (this.tipoimpuestofiltro === 'P') {
            for (const i in this.ltipoimpuestotodos) {
                if (this.ltipoimpuestotodos.hasOwnProperty(i)) {
                    const reg = this.ltipoimpuestotodos[i];
                    if (reg.esporproducto === true) {
                        this.ltipoimpuesto.push({ label: reg.nombre, value: reg.pk })
                    }
                }
            }
        }
        // si -> si es V
        if (this.tipoimpuestofiltro === 'V') {
            for (const i in this.ltipoimpuestotodos) {
                if (this.ltipoimpuestotodos.hasOwnProperty(i)) {
                    const reg = this.ltipoimpuestotodos[i];
                    if (reg.esporproveedor === true) {
                        this.ltipoimpuesto.push({ label: reg.nombre, value: reg.pk })
                    }
                }
            }
        }
        // si -> si es  T
        if (this.tipoimpuestofiltro === 'T') {
            for (const i in this.ltipoimpuestotodos) {
                if (this.ltipoimpuestotodos.hasOwnProperty(i)) {
                    const reg = this.ltipoimpuestotodos[i];
                    this.ltipoimpuesto.push({ label: reg.nombre, value: reg.pk })
                }
            }
        }

        this.displayLov = true;
        if (this.estaVacio(this.mfiltros.ctipoimpuesto)) {
            if (this.ltipoimpuesto.length > 1) {
                this.mfiltros.ctipoimpuesto = this.ltipoimpuesto[1].value;
            }
        }
    }

    public ejecutarCons(event) {
        this.consultar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaImpuestos = super.crearConsulta('TtrbTipoImpuesto', 'Y', 't.pk', null, null, null);
        consultaImpuestos.cantidad = 40;
        this.addConsultaCatalogos('TIPOIMPUESTOS', consultaImpuestos, null, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        this.ltipoimpuestotodos = resp.TIPOIMPUESTOS;
    }


    // fijarFiltroTipoConsulta(event: any) {
    //   delete this.tipoimpuestofiltro;
    //   this.consultar();
    // }

}
