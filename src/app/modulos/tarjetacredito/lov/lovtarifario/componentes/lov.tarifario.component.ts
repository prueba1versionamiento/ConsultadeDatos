import { Component, OnInit, AfterViewInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { Itarifario } from '../../../interfaces/tarifario.interface';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-lov-tarifario',
  templateUrl: 'lov.tarifario.html',
  standalone: true,
  imports: [SharedModule, AutofocusDirective]

})
export class LovTarifarioComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoCliente = new EventEmitter<Itarifario>();
  displayLov: boolean = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TtcTarifario', 'LOVTARIFARIO', false, false);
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
    // let script: string = 'Select t from TtcTarifario t where t.estado = 1';
    let script: string = `select t.* , t3.NOMBRE as nombreccatalogo , t2.NOMBRE as nombreccatalogodetalle from TTCTARIFARIO t right join TCRCATALOGODETALLE t2 on t.CCATALOGODETALLESERVICIO = t2.CCATALOGODETALLE right join TCRCATALOGO t3 on t.CCATALOGOSERVICIO = t3.CCATALOGO where t.ESTADO = 1`;
    let cantFiltros = Object.keys(this.mfiltros).length;

    let isFiltro: boolean = cantFiltros > 0 ? true : false;
    let arrFiltros: any[] = Object.entries(this.mfiltros);

    if (isFiltro) {
      script = script + ` and`;
      for (let index = 0; index < arrFiltros.length; index++) {
        const valor: any[] = arrFiltros[index];
        if (index === 0) {
          if (typeof (valor[1]) === 'string') {
            if (valor[0].includes('_')) {
              valor[0] = valor[0].replace('_', '.');
              if (valor[0].includes('NOMBRE')) {
                valor[0] = valor[0].substring(0, 9);
              }
            }
            script += ` ${valor[0]} like '%${valor[1]}%'`;
          }
          else {
            if (valor[1] === null) {
              script = script.replace(' and', '');
              break;
            }
            if (valor[0].includes('_')) {
              valor[0] = valor[0].replace('_', '.');
              if (valor[0].includes('NOMBRE')) {
                valor[0].substring(0, 9);
              }
            }
            script += ` ${valor[0]} = ${valor[1]}`;
          }
        }
        else {
          if (typeof (valor[1]) === 'string') {
            if (valor[0].includes('_')) {
              valor[0] = valor[0].replace('_', '.');
              if (valor[0].includes('NOMBRE')) {
                valor[0] = valor[0].substring(0, 9);
              }
            }
            script += ` and ${valor[0]} like '%${valor[1]}%'`;
          }
          else {
            if (valor[1] === null) {
              if (valor[1] === null) {
                script = script.replace(' and', '');
                break;
              }
            }
            if (valor[0].includes('_')) {
              valor[0] = valor[0].replace('_', '.');
            }
            script += ` and ${valor[0]} = ${valor[1]}`;
          }
        }
      }
    }
    this.rqConsulta.consulta = {
      LOVTARIFARIO: {
        'lista': true,
        'nativa': true,
        'query': script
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
    const data: Itarifario = evento.data;

    this.eventoCliente.emit(data);
    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialog() {
    this.displayLov = true;
  }

}
