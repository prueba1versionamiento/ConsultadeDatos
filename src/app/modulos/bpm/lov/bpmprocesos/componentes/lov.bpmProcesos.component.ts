import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-lov-bpm-procesos',
  templateUrl: 'lov.bpmProcesos.html',
  standalone: true,
  imports: [SharedModule]
})
export class LovBpmProcesosComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoCliente = new EventEmitter();
  displayLov = false;

  public lbaseconocimiento: SelectItem[] = [{ label: '...', value: null }];

  public isConsCatalogo = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TbpmDefinicionFlujo', 'LOVBPMPROCESOS', false);
  }

  ngOnInit() {
    this.formFiltrosBase = this.formFiltros;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TbpmBaseConocimiento', 'cmodulo', 'cmodulo', 't.pk.cbaseconocimiento=i.pk');
    this.addConsulta(consulta);
    return consulta;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  seleccionaRegistro(evento: any) {
    this.eventoCliente.emit({ registro: evento.data });
    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialog() {
    this.displayLov = true;
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const mfiltroscat: any = {};
    mfiltroscat.cmodulo = this.mcampos.cmodulo;
    const conBaseConComp = super.crearConsulta('TbpmBaseConocimiento', 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp, mfiltroscat);
    this.addConsultaCatalogos('BASECONOCIMIENTO', conBaseConComp, this.lbaseconocimiento, this.llenarBaseCon, 'pk', this.componentehijo);

    this.ejecutarConsultaCatalogos();
  }

  public llenarBaseCon(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);

    if (pListaResp.length > 0 && !componentehijo.estaVacio(pListaResp[0])) {
      componentehijo.mfiltrosigual.pk_cbaseconocimiento = pListaResp[0].pk;
      componentehijo.consultar();
    }
  }
}
