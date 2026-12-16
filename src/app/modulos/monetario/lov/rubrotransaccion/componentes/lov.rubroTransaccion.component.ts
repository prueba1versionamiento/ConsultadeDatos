import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';

@Component({
  selector: 'app-lov-rubrotransaccion',
  templateUrl: 'lov.rubroTransaccion.html',
  standalone: true,
  imports: [SharedModule, AutofocusDirective]
})
export class LovRubroTransaccionComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoRetornoLov = new EventEmitter();

  @Input() disabledFilter: boolean = false;

  displayLov = false;

  public lclase: SelectItem[] = [{ label: '...', value: null }];

  public lmodulos: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TmonRubro', 'LOVTMONRUBRO', false, false);
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
    this.consultarCatalogos();
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.crubro', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.cmodulo=t.pk.cmodulo and i.pk.ctransaccion=t.pk.ctransaccion');
    consulta.addSubquery('TmonSaldo', 'nombre', 'nsaldo', 'i.pk=t.csaldo');

    consulta.setCantidad(20);
    this.addConsulta(consulta);
    return consulta;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  seleccionaRegistro(evento: any) {
    this.eventoRetornoLov.emit({ registro: evento.data });
    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialog(cmodulo: any = null, ctransaccion: any = null) {
    if (cmodulo !== undefined && cmodulo !== null) {
      this.mfiltros.pk_cmodulo = cmodulo;
    }

    if (ctransaccion !== undefined && ctransaccion !== null) {
      this.mfiltros.pk_ctransaccion = ctransaccion;
    }

    this.displayLov = true;
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultamod = super.crearConsulta('TgenModulo', 'Y', 't.nombre', {}, {});
    consultamod.cantidad = 100;
    this.addConsultaCatalogos('MODULOS', consultamod, this.lmodulos, this.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }
}
