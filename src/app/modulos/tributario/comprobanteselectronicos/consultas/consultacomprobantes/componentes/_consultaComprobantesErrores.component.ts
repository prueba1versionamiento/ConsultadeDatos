import { NgForm } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-comprobante-errores',
    templateUrl: '_consultaComprobantesErrores.html',
    standalone: true,
    imports: [SharedModule]
})
export class ConsultaComprobantesErroresComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Input()
    ccomprobante = null;

    displayDialog = false;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TtrbComprobanteError', 'TTRBCOMPROBANTEERROR', false, true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();
    }

    consultar() {
        if (this.estaVacio(this.ccomprobante)) {
            this.mostrarMensajeError('COMPROBANTE REQUERIDO');
            return;
        }
        this.mfiltros.pk_ccomprobante = this.ccomprobante;
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.csecuencia', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TtrbTipoErrorComprobante', 'nombre', 'mensaje', 'i.pk=t.codigoerror');
        consulta.addSubquery('TtrbTipoErrorComprobante', 'motivo', 'infadicional', 'i.pk=t.codigoerror');
        consulta.addSubquery('TtrbTipoErrorComprobante', 'eserror', 'eserror', 'i.pk=t.codigoerror');
        this.addConsulta(consulta);
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        for (const item of this.lregistros) {
            item.mdatos.codigo = item.codigoerror;
            if (!this.estaVacio(item.msgresultado)) {
                item.mdatos.codigo = item.msgresultado;
            }

            if (!this.estaVacio(item.msgdescripcion)) {
                item.mdatos.mensaje = item.msgdescripcion;
            }

            if (!this.estaVacio(item.msginfadicional)) {
                item.mdatos.infadicional = item.msginfadicional;
            }

            item.mdatos.ntipo = 'ADVERTENCIA';
            if (item.mdatos.eserror) {
                item.mdatos.ntipo = 'ERROR';
            }
            if (!this.estaVacio(item.msgtipoerror)) {
                item.mdatos.ntipo = item.msgtipoerror;
            }
        }
    }

    showDialog() {
        this.displayDialog = true;
    }
}
