import { Component, OnInit, AfterViewInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { Iparametrizacion } from "../../../interfaces/parametrizacion.interface";
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-lov-parametrizacion',
  templateUrl: 'lov.parametrizacion.html',
  standalone: true,
  imports: [SharedModule, AutofocusDirective]
})
export class LovParametrizacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoCliente = new EventEmitter<Iparametrizacion>();
  displayLov: boolean = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TtcParametrizacionServicio', 'LOVPARAMETRIZACION', false, false);
  }

  ngOnInit() {
    this.formFiltrosBase = this.formFiltros;
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }

  ngAfterViewInit() {
  }

  public crearDtoConsulta() {
    let script: string = 'Select t from TtcParametrizacionServicio t where t.estado = 1';
    let cantFiltros = Object.keys(this.mfiltros).length;

    let isFiltro: boolean = cantFiltros > 0 ? true : false;
    let arrFiltros: any[] = Object.entries(this.mfiltros);

    if (isFiltro) {
      script = script + ` and`;
      for (let index = 0; index < arrFiltros.length; index++) {
        const valor: any[] = arrFiltros[index];
        if (index == 0) {
          script += ` t.${valor[0]} like '%${valor[1]}%'`;
        } else {
          script += ` or t.${valor[0]} = '${valor[1]}'`;
        }
      }
    }
    this.rqConsulta.consulta = {
      LOVPARAMETRIZACION: {
        lista: true,
        query: script
      }
    };
    this.rqConsulta.CODIGOCONSULTA = 'CONSULTACFDBATCH';

    this.mfiltros = [];
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
    this.mfiltros = [];
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  seleccionaRegistro(evento: any) {
    const data: Iparametrizacion = evento.data;

    this.eventoCliente.emit(data);
    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialog() {
    this.displayLov = true;
  }

}
